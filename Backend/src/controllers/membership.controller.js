import { Invitation } from '../models/Invitation.js';
import { JoinRequest } from '../models/JoinRequest.js';
import { Squad } from '../models/Squad.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { inferSkillFromRole, normalizeAndSyncRoleSlots } from '../utils/roleSlotHelper.js';
import { serializeSquad, serializeSquadMember } from '../utils/squadSerializer.js';
import { serializePublicUser } from '../utils/userSerializer.js';
import {
  getActiveSquadMember,
  isSquadManager,
  POPULATE_SQUAD_USER_FIELDS,
  populateSquadRelations,
} from './squad.controller.js';

function usersShareUniversity(squad, user) {
  if (!squad || squad.targetNetwork !== 'within_university') return true;
  if (!user) return false;

  const squadUniId = squad.university?._id
    ? squad.university._id.toString()
    : squad.university?.toString();
  const userUniId = user.universityId?._id
    ? user.universityId._id.toString()
    : user.universityId?.toString();

  if (squadUniId && userUniId) {
    return squadUniId === userUniId;
  }

  const squadUniName = (squad.universityName || '').trim().toLowerCase();
  const userUniName = (user.university || '').trim().toLowerCase();
  return Boolean(squadUniName && userUniName && squadUniName === userUniName);
}

async function assertJoinConstraints(squad, candidateUser) {
  if (squad.targetNetwork === 'within_university' && !usersShareUniversity(squad, candidateUser)) {
    throw new ApiError(
      400,
      `This squad is restricted to builders from ${squad.universityName || 'the squad university'}.`
    );
  }

  const minFemale = Number(squad.minFemaleMembers || 0);
  if (minFemale > 0 && candidateUser?.gender !== 'female') {
    await squad.populate('members.userId', 'gender');
    const activeMembers = (squad.members || []).filter((m) => m.membershipStatus === 'active');
    const currentFemales = activeMembers.filter((m) => m.userId?.gender === 'female').length;
    const slotsRemainingAfterJoin = (squad.maximumMembers || 4) - (activeMembers.length + 1);
    if (currentFemales + slotsRemainingAfterJoin < minFemale) {
      throw new ApiError(
        400,
        `Remaining seats must be reserved to satisfy this squad's minimum female member requirement (${minFemale}).`
      );
    }
  }
}

function resolveOpenLeaderRole(squad, requestedRole) {
  const syncedRoles = normalizeAndSyncRoleSlots({
    requiredRoles: squad.requiredRoles,
    members: squad.members,
    ownerId: squad.owner,
    leaderRole: squad.leaderRole,
    maximumMembers: squad.maximumMembers,
  });

  const openRoles = syncedRoles.filter(
    (r) => !r.isLeaderSlot && r.filledSlots < r.slots && r.status === 'Open'
  );

  if (openRoles.length === 0) {
    throw new ApiError(
      400,
      'No open role positions are currently available in this squad. The squad leader must open a role first.'
    );
  }

  const normalizedRequested = (requestedRole || '').toString().trim();
  if (!normalizedRequested) {
    throw new ApiError(
      400,
      `Please select one of the squad's open roles: ${openRoles.map((r) => r.role).join(', ')}.`
    );
  }

  const matched = openRoles.find(
    (r) => r.role.toLowerCase() === normalizedRequested.toLowerCase()
  );
  if (!matched) {
    throw new ApiError(
      400,
      `Role "${normalizedRequested}" is not currently open in this squad. Available open roles: ${openRoles.map((r) => r.role).join(', ')}.`
    );
  }

  return matched.role;
}

const PENDING_LEADER_ROLE_LABEL = 'Pending Leader Assignment';
const JOIN_REQUEST_SQUAD_FIELDS =
  'name initials logo projectTitle owner leaderRole maximumMembers members requiredRoles';

function getSquadOpenNonLeaderRoles(squad) {
  const syncedRoles = normalizeAndSyncRoleSlots({
    requiredRoles: squad.requiredRoles,
    members: squad.members,
    ownerId: squad.owner,
    leaderRole: squad.leaderRole,
    maximumMembers: squad.maximumMembers,
  });
  return syncedRoles.filter(
    (r) => !r.isLeaderSlot && r.filledSlots < r.slots && r.status === 'Open'
  );
}

function resolveJoinRequestSubmitRole(squad, requestedRole) {
  const openRoles = getSquadOpenNonLeaderRoles(squad);
  if (openRoles.length === 0) {
    return PENDING_LEADER_ROLE_LABEL;
  }

  const normalizedRequested = (requestedRole || '').toString().trim();
  if (!normalizedRequested) {
    throw new ApiError(
      400,
      `Please select one of the squad's open roles: ${openRoles.map((r) => r.role).join(', ')}.`
    );
  }

  const matched = openRoles.find(
    (r) => r.role.toLowerCase() === normalizedRequested.toLowerCase()
  );
  if (!matched) {
    throw new ApiError(
      400,
      `Role "${normalizedRequested}" is not currently open in this squad. Available open roles: ${openRoles.map((r) => r.role).join(', ')}.`
    );
  }

  return matched.role;
}

function isSquadLeader(squad, userId) {
  if (!squad || !userId) return false;
  return squad.owner.toString() === userId.toString();
}

function serializeJoinRequest(doc) {
  const applicantPopulated =
    doc.applicant && typeof doc.applicant === 'object' && 'email' in doc.applicant;
  const squadPopulated = doc.squad && typeof doc.squad === 'object' && 'name' in doc.squad;
  const openRoles = squadPopulated ? getSquadOpenNonLeaderRoles(doc.squad) : [];
  const activeCount = squadPopulated
    ? (doc.squad.members || []).filter((m) => m.membershipStatus === 'active').length
    : undefined;

  return {
    id: doc._id.toString(),
    squadId: squadPopulated ? doc.squad._id.toString() : doc.squad?.toString(),
    squad: squadPopulated
      ? {
          id: doc.squad._id.toString(),
          name: doc.squad.name,
          initials: doc.squad.initials,
          logo: doc.squad.logo || '',
          projectTitle: doc.squad.projectTitle,
          ownerId: doc.squad.owner?.toString(),
          maximumMembers: doc.squad.maximumMembers || 4,
          activeMemberCount: activeCount,
          openRoles,
        }
      : undefined,
    applicantId: applicantPopulated ? doc.applicant._id.toString() : doc.applicant?.toString(),
    applicant: applicantPopulated ? serializePublicUser(doc.applicant) : undefined,
    role: doc.role,
    intro: doc.intro || '',
    motivation: doc.motivation || '',
    experience: doc.experience || '',
    status: doc.status,
    reviewedAt: doc.reviewedAt || null,
    createdAt: doc.createdAt,
  };
}

function serializeInvitation(doc) {
  const inviteePopulated =
    doc.invitee && typeof doc.invitee === 'object' && 'email' in doc.invitee;
  const inviterPopulated =
    doc.inviter && typeof doc.inviter === 'object' && 'email' in doc.inviter;
  const squadPopulated = doc.squad && typeof doc.squad === 'object' && 'name' in doc.squad;

  return {
    id: doc._id.toString(),
    squadId: squadPopulated ? doc.squad._id.toString() : doc.squad?.toString(),
    squad: squadPopulated
      ? {
          id: doc.squad._id.toString(),
          name: doc.squad.name,
          initials: doc.squad.initials,
          logo: doc.squad.logo || '',
          projectTitle: doc.squad.projectTitle,
        }
      : undefined,
    inviterId: inviterPopulated ? doc.inviter._id.toString() : doc.inviter?.toString(),
    inviter: inviterPopulated ? serializePublicUser(doc.inviter) : undefined,
    inviteeId: inviteePopulated ? doc.invitee._id.toString() : doc.invitee?.toString(),
    invitee: inviteePopulated ? serializePublicUser(doc.invitee) : undefined,
    role: doc.role,
    status: doc.status,
    respondedAt: doc.respondedAt || null,
    createdAt: doc.createdAt,
  };
}

async function addMemberAtomically(squadId, userId, positionTitle) {
  // Remove any stale 'left' entry before pushing active membership cleanly
  await Squad.updateOne({ _id: squadId }, { $pull: { members: { userId, membershipStatus: 'left' } } });

  const updated = await Squad.findOneAndUpdate(
    {
      _id: squadId,
      status: { $ne: 'archived' },
      $expr: {
        $lt: [
          {
            $size: {
              $filter: {
                input: '$members',
                as: 'm',
                cond: { $eq: ['$$m.membershipStatus', 'active'] },
              },
            },
          },
          '$maximumMembers',
        ],
      },
      members: {
        $not: {
          $elemMatch: { userId, membershipStatus: 'active' },
        },
      },
    },
    {
      $push: {
        members: {
          userId,
          role: 'Member',
          positionTitle: positionTitle || 'Collaborator',
          joinedAt: new Date(),
          membershipStatus: 'active',
        },
      },
    },
    { returnDocument: 'after' }
  );

  if (!updated) {
    const current = await Squad.findById(squadId);
    if (!current) throw new ApiError(404, 'Squad not found.');
    if (getActiveSquadMember(current, userId)) {
      throw new ApiError(409, 'Developer is already an active member of this squad.');
    }
    throw new ApiError(400, `Squad has reached maximum capacity (${current.maximumMembers}).`);
  }

  // Mark matching Open role Filled and sync full status
  const openRoleIdx = (updated.requiredRoles || []).findIndex(
    (r) =>
      r.status === 'Open' &&
      r.role.toLowerCase() === (positionTitle || '').toLowerCase()
  );
  if (openRoleIdx !== -1) {
    updated.requiredRoles[openRoleIdx].status = 'Filled';
  }
  await updated.save();

  return updated;
}

export const submitJoinRequest = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (squad.visibility === 'private') {
    throw new ApiError(403, 'Cannot submit join requests to a private squad.');
  }

  if (getActiveSquadMember(squad, req.user._id)) {
    throw new ApiError(409, 'You are already a member of this squad.');
  }

  const activeCount = (squad.members || []).filter((m) => m.membershipStatus === 'active').length;
  if (activeCount >= squad.maximumMembers || squad.status === 'full') {
    throw new ApiError(400, `This squad is already at full capacity (${squad.maximumMembers}).`);
  }

  await assertJoinConstraints(squad, req.user);

  const existingPending = await JoinRequest.findOne({
    squad: squad._id,
    applicant: req.user._id,
    status: 'pending',
  });
  if (existingPending) {
    throw new ApiError(409, 'You already have a pending join request for this squad.');
  }

  const { role, intro, motivation, experience } = req.body;
  const assignedRole = resolveJoinRequestSubmitRole(squad, role);
  const joinRequest = await JoinRequest.create({
    squad: squad._id,
    applicant: req.user._id,
    role: assignedRole,
    intro: intro.trim(),
    motivation: motivation.trim(),
    experience: experience?.trim() || '',
    status: 'pending',
  });

  await joinRequest.populate('squad', JOIN_REQUEST_SQUAD_FIELDS);
  await joinRequest.populate('applicant', POPULATE_SQUAD_USER_FIELDS);

  return sendSuccess(res, 201, 'Join request submitted.', {
    joinRequest: serializeJoinRequest(joinRequest),
  });
});

export const getSquadJoinRequests = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (!isSquadLeader(squad, req.user._id)) {
    throw new ApiError(403, 'Only the squad leader can view incoming join requests.');
  }

  const requests = await JoinRequest.find({ squad: squad._id })
    .populate('applicant', POPULATE_SQUAD_USER_FIELDS)
    .populate('squad', JOIN_REQUEST_SQUAD_FIELDS)
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Squad join requests retrieved.', {
    joinRequests: requests.map(serializeJoinRequest),
  });
});

export const getIncomingLeaderJoinRequests = asyncHandler(async (req, res) => {
  const leaderSquads = await Squad.find(
    { owner: req.user._id, status: { $ne: 'archived' } },
    '_id'
  ).lean();
  const squadIds = leaderSquads.map((s) => s._id);

  if (squadIds.length === 0) {
    return sendSuccess(res, 200, 'Incoming leader join requests retrieved.', {
      joinRequests: [],
    });
  }

  const requests = await JoinRequest.find({ squad: { $in: squadIds } })
    .populate('applicant', POPULATE_SQUAD_USER_FIELDS)
    .populate('squad', JOIN_REQUEST_SQUAD_FIELDS)
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Incoming leader join requests retrieved.', {
    joinRequests: requests.map(serializeJoinRequest),
  });
});

export const getMyJoinRequests = asyncHandler(async (req, res) => {
  const requests = await JoinRequest.find({ applicant: req.user._id })
    .populate('squad', JOIN_REQUEST_SQUAD_FIELDS)
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'My join requests retrieved.', {
    joinRequests: requests.map(serializeJoinRequest),
  });
});

export const acceptJoinRequest = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (!isSquadLeader(squad, req.user._id)) {
    throw new ApiError(403, 'Only the squad leader can accept join requests.');
  }

  const joinRequest = await JoinRequest.findOne({
    _id: req.params.requestId,
    squad: squad._id,
  });
  if (!joinRequest) {
    throw new ApiError(404, 'Join request not found.');
  }
  if (joinRequest.status !== 'pending') {
    throw new ApiError(400, `Join request is already ${joinRequest.status}.`);
  }

  const applicantUser = await User.findById(joinRequest.applicant);
  if (!applicantUser) {
    throw new ApiError(404, 'Applicant user not found.');
  }
  await assertJoinConstraints(squad, applicantUser);

  const openRoles = getSquadOpenNonLeaderRoles(squad);
  const requestedOverride = (req.body?.assignedRole || req.body?.role || '').toString().trim();
  let assignedRole = '';

  if (openRoles.length > 0) {
    const targetRole =
      requestedOverride ||
      (joinRequest.role !== PENDING_LEADER_ROLE_LABEL ? joinRequest.role : '');
    if (!targetRole) {
      throw new ApiError(
        400,
        `Please assign one of the open roles: ${openRoles.map((r) => r.role).join(', ')}.`
      );
    }
    const matchedOpen = openRoles.find(
      (r) => r.role.toLowerCase() === targetRole.toLowerCase()
    );
    if (matchedOpen) {
      assignedRole = matchedOpen.role;
    } else if (requestedOverride) {
      const synced = normalizeAndSyncRoleSlots({
        requiredRoles: squad.requiredRoles,
        members: squad.members,
        ownerId: squad.owner,
        leaderRole: squad.leaderRole,
        maximumMembers: squad.maximumMembers,
      });
      const totalAllocated = synced.reduce((sum, r) => sum + (Number(r.slots) || 1), 0);
      if (totalAllocated >= (squad.maximumMembers || 4)) {
        throw new ApiError(
          400,
          `All role slots are already allocated. Assign one of the open roles: ${openRoles.map((r) => r.role).join(', ')}.`
        );
      }
      squad.requiredRoles.push({
        role: requestedOverride,
        skill: inferSkillFromRole(requestedOverride),
        slots: 1,
        filledSlots: 0,
        isLeaderSlot: false,
        status: 'Open',
      });
      await squad.save();
      assignedRole = requestedOverride;
    } else {
      throw new ApiError(
        400,
        `Role "${targetRole}" is no longer open. Please assign one of the open roles: ${openRoles.map((r) => r.role).join(', ')}.`
      );
    }
  } else {
    const leaderChosenRole =
      requestedOverride ||
      (joinRequest.role !== PENDING_LEADER_ROLE_LABEL ? joinRequest.role : '');
    if (!leaderChosenRole) {
      throw new ApiError(
        400,
        'Please assign a role position to this applicant before accepting.'
      );
    }
    const synced = normalizeAndSyncRoleSlots({
      requiredRoles: squad.requiredRoles,
      members: squad.members,
      ownerId: squad.owner,
      leaderRole: squad.leaderRole,
      maximumMembers: squad.maximumMembers,
    });
    const totalAllocated = synced.reduce((sum, r) => sum + (Number(r.slots) || 1), 0);
    if (totalAllocated >= (squad.maximumMembers || 4)) {
      throw new ApiError(
        400,
        'All role slots are already filled or allocated. Open or adjust role positions first.'
      );
    }
    const existingNonLeaderIdx = squad.requiredRoles.findIndex(
      (r) => !r.isLeaderSlot && r.role.toLowerCase() === leaderChosenRole.toLowerCase()
    );
    if (existingNonLeaderIdx !== -1) {
      squad.requiredRoles[existingNonLeaderIdx].slots =
        (Number(squad.requiredRoles[existingNonLeaderIdx].slots) || 1) + 1;
    } else {
      squad.requiredRoles.push({
        role: leaderChosenRole,
        skill: inferSkillFromRole(leaderChosenRole),
        slots: 1,
        filledSlots: 0,
        isLeaderSlot: false,
        status: 'Open',
      });
    }
    await squad.save();
    assignedRole = leaderChosenRole;
  }

  const updatedSquad = await addMemberAtomically(
    squad._id,
    joinRequest.applicant,
    assignedRole
  );

  joinRequest.role = assignedRole;
  joinRequest.status = 'accepted';
  joinRequest.reviewedBy = req.user._id;
  joinRequest.reviewedAt = new Date();
  await joinRequest.save();

  await Invitation.updateMany(
    { squad: squad._id, invitee: joinRequest.applicant, status: 'pending' },
    { $set: { status: 'accepted', respondedAt: new Date() } }
  );

  await populateSquadRelations(updatedSquad);

  return sendSuccess(res, 200, 'Join request accepted.', {
    joinRequest: serializeJoinRequest(joinRequest),
    squad: serializeSquad(updatedSquad, req.user._id),
  });
});

export const rejectJoinRequest = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (!isSquadLeader(squad, req.user._id)) {
    throw new ApiError(403, 'Only the squad leader can reject join requests.');
  }

  const joinRequest = await JoinRequest.findOne({
    _id: req.params.requestId,
    squad: squad._id,
  });
  if (!joinRequest) {
    throw new ApiError(404, 'Join request not found.');
  }
  if (joinRequest.status !== 'pending') {
    throw new ApiError(400, `Join request is already ${joinRequest.status}.`);
  }

  joinRequest.status = 'rejected';
  joinRequest.reviewedBy = req.user._id;
  joinRequest.reviewedAt = new Date();
  await joinRequest.save();

  return sendSuccess(res, 200, 'Join request rejected.', {
    joinRequest: serializeJoinRequest(joinRequest),
  });
});

export const cancelJoinRequest = asyncHandler(async (req, res) => {
  const joinRequest = await JoinRequest.findOne({
    _id: req.params.requestId,
    squad: req.params.id,
  });

  if (!joinRequest) {
    throw new ApiError(404, 'Join request not found.');
  }

  if (joinRequest.applicant.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only cancel your own join requests.');
  }

  if (joinRequest.status !== 'pending') {
    throw new ApiError(400, `Only pending requests can be cancelled (current: ${joinRequest.status}).`);
  }

  joinRequest.status = 'cancelled';
  await joinRequest.save();

  return sendSuccess(res, 200, 'Join request cancelled.', {
    joinRequest: serializeJoinRequest(joinRequest),
  });
});

export const inviteDeveloperToSquad = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (!isSquadManager(squad, req.user._id)) {
    throw new ApiError(403, 'Only squad owners or admins can send invitations.');
  }

  const { userId, role } = req.body;
  if (userId.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot invite yourself to a squad.');
  }

  const invitee = await User.findById(userId);
  if (!invitee || invitee.isActive === false) {
    throw new ApiError(404, 'Target developer not found.');
  }

  if (getActiveSquadMember(squad, invitee._id)) {
    throw new ApiError(409, 'Developer is already a member of this squad.');
  }

  const activeCount = (squad.members || []).filter((m) => m.membershipStatus === 'active').length;
  if (activeCount >= squad.maximumMembers || squad.status === 'full') {
    throw new ApiError(400, `Squad has reached maximum capacity (${squad.maximumMembers}).`);
  }

  await assertJoinConstraints(squad, invitee);
  const assignedRole = resolveOpenLeaderRole(squad, role);

  const existingInvite = await Invitation.findOne({
    squad: squad._id,
    invitee: invitee._id,
    status: 'pending',
  });
  if (existingInvite) {
    throw new ApiError(409, 'A pending invitation has already been sent to this developer.');
  }

  const invitation = await Invitation.create({
    squad: squad._id,
    inviter: req.user._id,
    invitee: invitee._id,
    role: assignedRole,
    status: 'pending',
  });

  await invitation.populate('squad', 'name initials logo projectTitle');
  await invitation.populate('inviter', POPULATE_SQUAD_USER_FIELDS);
  await invitation.populate('invitee', POPULATE_SQUAD_USER_FIELDS);

  return sendSuccess(res, 201, 'Invitation sent.', {
    invitation: serializeInvitation(invitation),
  });
});

export const getSquadInvitations = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (!isSquadManager(squad, req.user._id)) {
    throw new ApiError(403, 'Only squad owners or admins can view squad invitations.');
  }

  const invitations = await Invitation.find({ squad: squad._id })
    .populate('invitee', POPULATE_SQUAD_USER_FIELDS)
    .populate('inviter', POPULATE_SQUAD_USER_FIELDS)
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Squad invitations retrieved.', {
    invitations: invitations.map(serializeInvitation),
  });
});

export const getMyInvitations = asyncHandler(async (req, res) => {
  const invitations = await Invitation.find({ invitee: req.user._id })
    .populate('squad', 'name initials logo projectTitle')
    .populate('inviter', POPULATE_SQUAD_USER_FIELDS)
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'My invitations retrieved.', {
    invitations: invitations.map(serializeInvitation),
  });
});

export const acceptInvitation = asyncHandler(async (req, res) => {
  const invitation = await Invitation.findById(req.params.id);
  if (!invitation) {
    throw new ApiError(404, 'Invitation not found.');
  }

  if (invitation.invitee.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only respond to invitations sent to you.');
  }

  if (invitation.status !== 'pending') {
    throw new ApiError(400, `Invitation is already ${invitation.status}.`);
  }

  const targetSquad = await Squad.findById(invitation.squad);
  if (!targetSquad) {
    throw new ApiError(404, 'Squad not found.');
  }
  await assertJoinConstraints(targetSquad, req.user);
  const assignedRole = resolveOpenLeaderRole(targetSquad, invitation.role);

  const updatedSquad = await addMemberAtomically(
    invitation.squad,
    req.user._id,
    assignedRole
  );

  invitation.status = 'accepted';
  invitation.respondedAt = new Date();
  await invitation.save();

  await JoinRequest.updateMany(
    { squad: invitation.squad, applicant: req.user._id, status: 'pending' },
    { $set: { status: 'accepted', reviewedAt: new Date() } }
  );

  await populateSquadRelations(updatedSquad);

  return sendSuccess(res, 200, 'Invitation accepted.', {
    invitation: serializeInvitation(invitation),
    squad: serializeSquad(updatedSquad, req.user._id),
  });
});

export const rejectInvitation = asyncHandler(async (req, res) => {
  const invitation = await Invitation.findById(req.params.id);
  if (!invitation) {
    throw new ApiError(404, 'Invitation not found.');
  }

  if (invitation.invitee.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only respond to invitations sent to you.');
  }

  if (invitation.status !== 'pending') {
    throw new ApiError(400, `Invitation is already ${invitation.status}.`);
  }

  invitation.status = 'rejected';
  invitation.respondedAt = new Date();
  await invitation.save();

  return sendSuccess(res, 200, 'Invitation rejected.', {
    invitation: serializeInvitation(invitation),
  });
});

export const getSquadMembers = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id).populate(
    'members.userId',
    POPULATE_SQUAD_USER_FIELDS
  );
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (squad.visibility === 'private') {
    if (!req.user || !getActiveSquadMember(squad, req.user._id)) {
      throw new ApiError(403, 'You do not have permission to view members of this private squad.');
    }
  }

  const activeMembers = (squad.members || [])
    .filter((m) => m.membershipStatus === 'active')
    .map(serializeSquadMember);

  return sendSuccess(res, 200, 'Squad members retrieved.', {
    members: activeMembers,
  });
});

export const removeSquadMember = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (!isSquadManager(squad, req.user._id)) {
    throw new ApiError(403, 'Only squad owners or admins can remove members.');
  }

  const targetUserId = req.params.userId;
  if (targetUserId === squad.owner.toString()) {
    throw new ApiError(403, 'The squad owner cannot be removed.');
  }

  const targetMember = getActiveSquadMember(squad, targetUserId);
  if (!targetMember) {
    throw new ApiError(404, 'Active member not found in this squad.');
  }

  if (
    targetMember.role === 'Admin' &&
    squad.owner.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, 'Only the squad owner can remove an admin.');
  }

  targetMember.membershipStatus = 'left';
  await squad.save();

  await populateSquadRelations(squad);

  return sendSuccess(res, 200, 'Member removed from squad.', {
    squad: serializeSquad(squad, req.user._id),
  });
});

export const updateSquadMemberRole = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  const isOwner = squad.owner.toString() === req.user._id.toString();
  if (!isOwner) {
    throw new ApiError(403, 'Only the squad owner can update member roles.');
  }

  const targetMember = getActiveSquadMember(squad, req.params.userId);
  if (!targetMember) {
    throw new ApiError(404, 'Active member not found in this squad.');
  }

  const { role, positionTitle } = req.body;

  if (role === 'Owner' && targetMember.userId.toString() !== squad.owner.toString()) {
    const currentOwnerMember = getActiveSquadMember(squad, squad.owner);
    if (currentOwnerMember) {
      currentOwnerMember.role = 'Admin';
    }
    targetMember.role = 'Owner';
    squad.owner = targetMember.userId;
  } else if (role !== undefined) {
    if (targetMember.userId.toString() === squad.owner.toString() && role !== 'Owner') {
      throw new ApiError(
        400,
        'Transfer ownership to another member before changing the owner role.'
      );
    }
    targetMember.role = role;
  }

  if (positionTitle !== undefined) {
    targetMember.positionTitle = positionTitle.trim();
  }

  await squad.save();
  await populateSquadRelations(squad);

  return sendSuccess(res, 200, 'Member role updated.', {
    squad: serializeSquad(squad, req.user._id),
  });
});

export const leaveSquad = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  const activeMember = getActiveSquadMember(squad, req.user._id);
  if (!activeMember) {
    throw new ApiError(400, 'You are not an active member of this squad.');
  }

  const isOwner = squad.owner.toString() === req.user._id.toString();
  const remainingMembers = (squad.members || []).filter(
    (m) => m.membershipStatus === 'active' && m.userId.toString() !== req.user._id.toString()
  );

  if (isOwner) {
    if (remainingMembers.length > 0) {
      const { nextLeaderId } = req.body || {};
      let successor = null;
      if (nextLeaderId) {
        successor = remainingMembers.find((m) => m.userId.toString() === nextLeaderId.toString());
        if (!successor) {
          throw new ApiError(400, 'Selected successor must be an active member of the squad.');
        }
      } else {
        successor =
          remainingMembers.find((m) => m.role === 'Admin') || remainingMembers[0];
      }
      successor.role = 'Owner';
      squad.owner = successor.userId;
    } else {
      squad.status = 'archived';
    }
  }

  activeMember.membershipStatus = 'left';
  await squad.save();

  return sendSuccess(res, 200, 'You have left the squad.', {
    squadId: squad._id.toString(),
  });
});
