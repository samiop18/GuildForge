import { Invitation } from '../models/Invitation.js';
import { JoinRequest } from '../models/JoinRequest.js';
import { Squad } from '../models/Squad.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeSquad } from '../utils/squadSerializer.js';
import { normalizeAndSyncRoleSlots } from '../utils/roleSlotHelper.js';
import { resolveOrCreateUniversity } from '../utils/universityResolver.js';

export const POPULATE_SQUAD_USER_FIELDS =
  'fullName name username avatar bio location gender university universityId specialization experienceLevel skills skillMatrix availability';

const SKILL_KEYS = ['frontend', 'backend', 'aiMl', 'uiUx', 'devOps', 'vibeCoding'];
const SKILL_ALIASES = {
  frontend: 'frontend',
  backend: 'backend',
  aiml: 'aiMl',
  'ai/ml': 'aiMl',
  uiux: 'uiUx',
  'ui/ux': 'uiUx',
  devops: 'devOps',
  vibecoding: 'vibeCoding',
  'vibe coding': 'vibeCoding',
};

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseCsvParam(rawValue) {
  if (!rawValue) return [];
  const items = Array.isArray(rawValue) ? rawValue : String(rawValue).split(',');
  return items.map((s) => String(s).trim()).filter(Boolean);
}

const SQUAD_ROLE_HINTS = {
  'frontend engineer': {
    skillName: 'Frontend',
    skillKey: 'frontend',
    pattern: /\b(frontend|front-end|react)\b|ui engineer/i,
  },
  frontend: {
    skillName: 'Frontend',
    skillKey: 'frontend',
    pattern: /\b(frontend|front-end|react)\b|ui engineer/i,
  },
  'backend architect': {
    skillName: 'Backend',
    skillKey: 'backend',
    pattern: /\b(backend|back-end|api|server|node)\b/i,
  },
  backend: {
    skillName: 'Backend',
    skillKey: 'backend',
    pattern: /\b(backend|back-end|api|server|node)\b/i,
  },
  'ai/ml engineer': {
    skillName: 'AI/ML',
    skillKey: 'aiMl',
    pattern: /\b(ai\/ml|ai|ml|llm)\b|machine learning|data/i,
  },
  'ai/ml': {
    skillName: 'AI/ML',
    skillKey: 'aiMl',
    pattern: /\b(ai\/ml|ai|ml|llm)\b|machine learning|data/i,
  },
  'ui/ux designer': {
    skillName: 'UI/UX',
    skillKey: 'uiUx',
    pattern: /\b(ui\/ux|ui|ux|figma|product design)\b|\bdesign/i,
  },
  'ui/ux': {
    skillName: 'UI/UX',
    skillKey: 'uiUx',
    pattern: /\b(ui\/ux|ui|ux|figma|product design)\b|\bdesign/i,
  },
  'devops engineer': {
    skillName: 'DevOps',
    skillKey: 'devOps',
    pattern: /\b(devops|cloud|infra|docker|sre)\b|ci\/cd/i,
  },
  devops: {
    skillName: 'DevOps',
    skillKey: 'devOps',
    pattern: /\b(devops|cloud|infra|docker|sre)\b|ci\/cd/i,
  },
  'ai-native builder': {
    skillName: 'Vibe Coding',
    skillKey: 'vibeCoding',
    pattern: /\b(vibe|prompt|agent)\b|ai-native/i,
  },
  'vibe coding': {
    skillName: 'Vibe Coding',
    skillKey: 'vibeCoding',
    pattern: /\b(vibe|prompt|agent)\b|ai-native/i,
  },
  'full-stack developer': {
    skillName: 'Backend',
    skillKey: 'backend',
    pattern: /full[- ]?stack|software engineer/i,
  },
};

function buildSquadNeededRoleClause(roleText) {
  const hint = SQUAD_ROLE_HINTS[roleText.toLowerCase()];
  const exactRegex = new RegExp(escapeRegex(roleText), 'i');
  const roleRegex = hint ? hint.pattern : exactRegex;
  const skillRegex = hint ? new RegExp(`^${escapeRegex(hint.skillName)}$`, 'i') : null;

  const openSlotMatch = {
    requiredRoles: {
      $elemMatch: {
        status: 'Open',
        $or: [
          { role: exactRegex },
          { role: roleRegex },
          ...(skillRegex ? [{ skill: skillRegex }] : []),
        ],
      },
    },
  };

  if (!hint) {
    return openSlotMatch;
  }

  // Also include non-full squads missing a filled slot for that role when they require >= 6 in that axis
  return {
    $or: [
      openSlotMatch,
      {
        $and: [
          { [`requiredSkills.${hint.skillKey}`]: { $gte: 6 } },
          {
            requiredRoles: {
              $not: {
                $elemMatch: {
                  status: 'Filled',
                  $or: [{ role: exactRegex }, { role: roleRegex }, { skill: skillRegex }],
                },
              },
            },
          },
        ],
      },
    ],
  };
}

function normalizeRequiredSkills(raw) {
  if (!raw || typeof raw !== 'object') return undefined;
  return {
    frontend: raw.frontend ?? raw.Frontend ?? 5,
    backend: raw.backend ?? raw.Backend ?? 5,
    aiMl: raw.aiMl ?? raw['AI/ML'] ?? raw.aiml ?? 5,
    uiUx: raw.uiUx ?? raw['UI/UX'] ?? raw.uiux ?? 5,
    devOps: raw.devOps ?? raw.DevOps ?? raw.devops ?? 5,
    vibeCoding: raw.vibeCoding ?? raw['Vibe Coding'] ?? 5,
  };
}

export function extractMemberUserId(member) {
  if (!member?.userId) return '';
  return member.userId._id ? member.userId._id.toString() : member.userId.toString();
}

export function getActiveSquadMember(squad, userId) {
  if (!userId) return undefined;
  const targetId = userId._id ? userId._id.toString() : userId.toString();
  return (squad.members || []).find(
    (m) => extractMemberUserId(m) === targetId && m.membershipStatus === 'active'
  );
}

export function isSquadManager(squad, userId) {
  if (!squad || !userId) return false;
  if (squad.owner.toString() === userId.toString()) return true;
  const activeMember = getActiveSquadMember(squad, userId);
  return activeMember?.role === 'Admin';
}

export async function populateSquadRelations(squad) {
  if (!squad) return squad;
  await squad.populate('owner', POPULATE_SQUAD_USER_FIELDS);
  await squad.populate('members.userId', POPULATE_SQUAD_USER_FIELDS);
  await squad.populate('university', 'name shortName domain country');
  return squad;
}

async function resolveSquadUniversityForUser(user, { universityId, universityName } = {}) {
  const resolved = await resolveOrCreateUniversity({
    universityId: universityId || user?.universityId,
    universityName: universityName || user?.university,
  });

  if (resolved && user && !user.universityId) {
    user.universityId = resolved._id;
    user.university = resolved.name;
    await user.save();
  }

  return resolved;
}

export const createSquad = asyncHandler(async (req, res) => {
  const {
    name,
    initials,
    description = '',
    logo,
    projectTitle,
    projectDescription,
    category,
    technologies,
    expectedOutcome,
    requiredSkills,
    requiredRoles,
    maximumMembers,
    minimumMembers,
    minFemaleMembers,
    targetNetwork = 'any_university',
    universityId,
    universityName,
    leaderRole,
    collaborationMode,
    preferredExperience,
    duration,
    hackathonParticipation,
    visibility = 'public',
  } = req.body;

  const maxMembersNum = Number(maximumMembers) || 4;
  const minMembersNum = minimumMembers !== undefined ? Number(minimumMembers) : Math.min(2, maxMembersNum);
  const minFemaleNum = minFemaleMembers !== undefined ? Number(minFemaleMembers) : 0;

  if (minMembersNum > maxMembersNum) {
    throw new ApiError(400, `Minimum members (${minMembersNum}) cannot exceed maximum members (${maxMembersNum}).`);
  }
  if (minFemaleNum > maxMembersNum) {
    throw new ApiError(400, `Minimum female members (${minFemaleNum}) cannot exceed maximum members (${maxMembersNum}).`);
  }
  if (visibility === 'private') {
    throw new ApiError(400, 'Private visibility is only allowed once the squad is full.');
  }

  const normalizedLeaderRole = (leaderRole || '').trim() || 'Squad Lead';
  let linkedUniversity = null;
  if (targetNetwork === 'within_university') {
    linkedUniversity = await resolveSquadUniversityForUser(req.user, {
      universityId,
      universityName,
    });
    if (!linkedUniversity) {
      throw new ApiError(
        400,
        'Please select or enter your university before creating a university-only squad.'
      );
    }
  }

  const initialMembers = [
    {
      userId: req.user._id,
      role: 'Owner',
      positionTitle: normalizedLeaderRole,
      joinedAt: new Date(),
      membershipStatus: 'active',
    },
  ];
  const syncedRoles = normalizeAndSyncRoleSlots({
    requiredRoles: Array.isArray(requiredRoles) ? requiredRoles : [],
    members: initialMembers,
    ownerId: req.user._id,
    leaderRole: normalizedLeaderRole,
    maximumMembers: maxMembersNum,
  });
  const totalSlots = syncedRoles.reduce((sum, r) => sum + (Number(r.slots) || 1), 0);
  if (totalSlots > maxMembersNum) {
    throw new ApiError(
      400,
      `Total role slots (${totalSlots}) cannot exceed maximum squad members (${maxMembersNum}).`
    );
  }

  const squad = await Squad.create({
    name: name.trim(),
    initials: initials ? initials.trim().toUpperCase().slice(0, 2) : undefined,
    description: description.trim(),
    logo: logo || '',
    owner: req.user._id,
    leaderRole: normalizedLeaderRole,
    members: initialMembers,
    projectTitle: projectTitle.trim(),
    projectDescription: projectDescription?.trim() || description.trim(),
    category: category || 'AI/ML',
    technologies: Array.isArray(technologies) ? technologies : [],
    expectedOutcome: expectedOutcome?.trim() || 'Working MVP',
    requiredSkills: normalizeRequiredSkills(requiredSkills),
    requiredRoles: syncedRoles,
    maximumMembers: maxMembersNum,
    minimumMembers: minMembersNum,
    minFemaleMembers: minFemaleNum,
    targetNetwork,
    university: linkedUniversity ? linkedUniversity._id : null,
    universityName: linkedUniversity ? linkedUniversity.name : '',
    collaborationMode: collaborationMode || 'remote',
    preferredExperience: preferredExperience || 'Intermediate',
    duration: duration || '4 Weeks',
    hackathonParticipation: hackathonParticipation ?? true,
    visibility: 'public',
    status: 'recruiting',
  });

  await populateSquadRelations(squad);

  return sendSuccess(res, 201, 'Squad created successfully.', {
    squad: serializeSquad(squad, req.user._id),
  });
});

export const listAccessibleSquads = asyncHandler(async (req, res) => {
  const squads = await Squad.find({
    $or: [
      { visibility: 'public', status: { $ne: 'archived' } },
      { members: { $elemMatch: { userId: req.user._id, membershipStatus: 'active' } } },
    ],
  })
    .populate('owner', POPULATE_SQUAD_USER_FIELDS)
    .populate('members.userId', POPULATE_SQUAD_USER_FIELDS)
    .populate('university', 'name shortName domain country')
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Accessible squads retrieved.', {
    squads: squads.map((sq) => serializeSquad(sq, req.user._id)),
  });
});

export const discoverSquads = asyncHandler(async (req, res) => {
  const {
    q,
    search,
    role,
    roles,
    techStacks,
    technology,
    category,
    skill,
    minProficiency,
    maxSize,
    openOnly,
    collaborationMode,
    hackathonParticipation,
    status,
    page = '1',
    limit = '12',
  } = req.query;

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const andClauses = [{ visibility: 'public' }];

  if (status && status !== 'All') {
    andClauses.push({ status });
  } else {
    andClauses.push({ status: { $ne: 'archived' } });
  }

  const rawSearch = (q ?? search ?? '').toString().trim();
  if (rawSearch) {
    const tokens = rawSearch
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);

    for (const token of tokens) {
      const safeRegex = new RegExp(escapeRegex(token), 'i');
      andClauses.push({
        $or: [
          { name: safeRegex },
          { description: safeRegex },
          { projectTitle: safeRegex },
          { category: safeRegex },
          { universityName: safeRegex },
          { leaderRole: safeRegex },
          { technologies: safeRegex },
          { 'requiredRoles.role': safeRegex },
          { 'requiredRoles.skill': safeRegex },
        ],
      });
    }
  }

  // Filter squads missing, requiring, or needing selected roles
  const selectedRoles = parseCsvParam(roles ?? role).filter(
    (r) => !['all', 'any'].includes(r.toLowerCase())
  );
  if (selectedRoles.length > 0) {
    andClauses.push({ status: { $ne: 'full' } });
    andClauses.push({
      $expr: {
        $lt: [
          {
            $size: {
              $filter: {
                input: { $ifNull: ['$members', []] },
                as: 'm',
                cond: { $eq: ['$$m.membershipStatus', 'active'] },
              },
            },
          },
          { $ifNull: ['$maximumMembers', 4] },
        ],
      },
    });
    andClauses.push({
      $or: selectedRoles.map((r) => buildSquadNeededRoleClause(r)),
    });
  }

  // Filter squads requiring/using selected tech stacks
  const selectedStacks = parseCsvParam(techStacks);
  if (technology && technology !== 'All') {
    selectedStacks.push(technology.trim());
  }
  const uniqueStacks = [...new Set(selectedStacks.map((s) => s.trim()).filter(Boolean))];
  for (const stack of uniqueStacks) {
    andClauses.push({ technologies: new RegExp(escapeRegex(stack), 'i') });
  }

  if (category && category !== 'All') {
    andClauses.push({ category });
  }

  if (collaborationMode && collaborationMode !== 'All') {
    andClauses.push({ collaborationMode });
  }

  if (hackathonParticipation === 'true') {
    andClauses.push({ hackathonParticipation: true });
  } else if (hackathonParticipation === 'false') {
    andClauses.push({ hackathonParticipation: false });
  }

  if (openOnly === 'true') {
    andClauses.push({ requiredRoles: { $elemMatch: { status: 'Open' } } });
  }

  if (maxSize && maxSize !== 'All') {
    const parsedMax = Number(maxSize);
    if (Number.isFinite(parsedMax)) {
      andClauses.push({ maximumMembers: { $lte: parsedMax } });
    }
  }

  const parsedMin = Math.min(10, Math.max(0, Number(minProficiency) || 0));
  if (skill && skill !== 'All') {
    const normalizedSkill = SKILL_ALIASES[skill.trim().toLowerCase()];
    if (normalizedSkill) {
      andClauses.push({
        [`requiredSkills.${normalizedSkill}`]: { $gte: Math.max(1, parsedMin) },
      });
    }
  } else if (parsedMin > 0) {
    andClauses.push({
      $or: SKILL_KEYS.map((key) => ({ [`requiredSkills.${key}`]: { $gte: parsedMin } })),
    });
  }

  const filter = { $and: andClauses };

  const [totalResults, squads] = await Promise.all([
    Squad.countDocuments(filter),
    Squad.find(filter)
      .populate('owner', POPULATE_SQUAD_USER_FIELDS)
      .populate('members.userId', POPULATE_SQUAD_USER_FIELDS)
      .populate('university', 'name shortName domain country')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
  ]);

  return sendSuccess(res, 200, 'Public squads retrieved.', {
    squads: squads.map((sq) => serializeSquad(sq, req.user?._id || null)),
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalResults,
      totalPages: Math.max(1, Math.ceil(totalResults / limitNum)),
    },
  });
});

export const getMySquads = asyncHandler(async (req, res) => {
  const { tab = 'all', role } = req.query;

  const filter = {
    members: { $elemMatch: { userId: req.user._id, membershipStatus: 'active' } },
  };

  if (tab === 'created') {
    filter.owner = req.user._id;
  } else if (tab === 'joined') {
    filter.owner = { $ne: req.user._id };
  }

  if (role && typeof role === 'string' && role.trim()) {
    const roleRegex = new RegExp(escapeRegex(role.trim()), 'i');
    filter.$or = [
      { 'requiredRoles.role': roleRegex },
      { 'requiredRoles.skill': roleRegex },
      { 'members.positionTitle': roleRegex },
    ];
  }

  const squads = await Squad.find(filter)
    .populate('owner', POPULATE_SQUAD_USER_FIELDS)
    .populate('members.userId', POPULATE_SQUAD_USER_FIELDS)
    .populate('university', 'name shortName domain country')
    .sort({ updatedAt: -1 });

  return sendSuccess(res, 200, 'My squads retrieved.', {
    squads: squads.map((sq) => serializeSquad(sq, req.user._id)),
  });
});

export const getSquadById = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id)
    .populate('owner', POPULATE_SQUAD_USER_FIELDS)
    .populate('members.userId', POPULATE_SQUAD_USER_FIELDS)
    .populate('university', 'name shortName domain country');

  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (squad.visibility === 'private') {
    if (!req.user) {
      throw new ApiError(403, 'This squad is private.');
    }
    const isMember = Boolean(getActiveSquadMember(squad, req.user._id));
    if (!isMember) {
      const hasInvite = await Invitation.exists({
        squad: squad._id,
        invitee: req.user._id,
        status: 'pending',
      });
      if (!hasInvite) {
        throw new ApiError(403, 'You do not have permission to view this private squad.');
      }
    }
  }

  return sendSuccess(res, 200, 'Squad details retrieved.', {
    squad: serializeSquad(squad, req.user?._id || null),
  });
});

export const updateSquad = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id).populate('members.userId', POPULATE_SQUAD_USER_FIELDS);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (!isSquadManager(squad, req.user._id)) {
    throw new ApiError(403, 'Only the squad owner or an admin can update squad details.');
  }

  const body = req.body || {};
  const activeMembers = (squad.members || []).filter((m) => m.membershipStatus === 'active');

  const nextMaxMembers =
    body.maximumMembers !== undefined ? Number(body.maximumMembers) : squad.maximumMembers;
  if (nextMaxMembers < activeMembers.length) {
    throw new ApiError(
      400,
      `Squad max members (${nextMaxMembers}) cannot be smaller than active member count (${activeMembers.length}).`
    );
  }

  const nextMinMembers =
    body.minimumMembers !== undefined ? Number(body.minimumMembers) : (squad.minimumMembers ?? 2);
  if (nextMinMembers > nextMaxMembers) {
    throw new ApiError(
      400,
      `Minimum members (${nextMinMembers}) cannot exceed maximum members (${nextMaxMembers}).`
    );
  }

  const nextMinFemale =
    body.minFemaleMembers !== undefined ? Number(body.minFemaleMembers) : (squad.minFemaleMembers ?? 0);
  if (nextMinFemale > nextMaxMembers) {
    throw new ApiError(
      400,
      `Minimum female members (${nextMinFemale}) cannot exceed maximum members (${nextMaxMembers}).`
    );
  }

  const activeFemaleCount = activeMembers.filter((m) => m.userId?.gender === 'female').length;
  const activeNonFemaleCount = activeMembers.length - activeFemaleCount;
  if (nextMaxMembers - activeNonFemaleCount < nextMinFemale) {
    throw new ApiError(
      400,
      `Cannot require ${nextMinFemale} female members when ${activeNonFemaleCount} non-female seats are already filled in a ${nextMaxMembers}-member squad.`
    );
  }

  const isFullAfterUpdate = activeMembers.length >= nextMaxMembers;
  if (body.visibility === 'private' && !isFullAfterUpdate) {
    throw new ApiError(400, 'Squad can only be set to Private when it is full.');
  }

  squad.maximumMembers = nextMaxMembers;
  squad.minimumMembers = nextMinMembers;
  squad.minFemaleMembers = nextMinFemale;

  if (body.targetNetwork !== undefined) {
    squad.targetNetwork = body.targetNetwork;
    if (body.targetNetwork === 'any_university') {
      squad.university = null;
      squad.universityName = '';
    } else if (body.targetNetwork === 'within_university') {
      const linkedUniversity = await resolveSquadUniversityForUser(req.user, {
        universityId: body.universityId,
        universityName: body.universityName,
      });
      if (!linkedUniversity) {
        throw new ApiError(
          400,
          'Please select or enter your university before restricting this squad to your university.'
        );
      }
      squad.university = linkedUniversity._id;
      squad.universityName = linkedUniversity.name;
    }
  } else if (squad.targetNetwork === 'within_university' && (body.universityId || body.universityName)) {
    const linkedUniversity = await resolveSquadUniversityForUser(req.user, {
      universityId: body.universityId,
      universityName: body.universityName,
    });
    if (linkedUniversity) {
      squad.university = linkedUniversity._id;
      squad.universityName = linkedUniversity.name;
    }
  }

  if (body.ownerId !== undefined && body.ownerId.toString() !== squad.owner.toString()) {
    if (squad.owner.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only the current squad owner can transfer squad ownership.');
    }
    const nextOwnerMember = getActiveSquadMember(squad, body.ownerId);
    if (!nextOwnerMember) {
      throw new ApiError(400, 'New squad owner must be an active member of the squad.');
    }
    const prevOwnerMember = getActiveSquadMember(squad, squad.owner);
    if (prevOwnerMember) {
      prevOwnerMember.role = 'Admin';
    }
    nextOwnerMember.role = 'Owner';
    squad.owner = nextOwnerMember.userId._id ? nextOwnerMember.userId._id : nextOwnerMember.userId;
  }

  if (body.leaderRole !== undefined) {
    const trimmedLeaderRole = body.leaderRole.trim();
    squad.leaderRole = trimmedLeaderRole;
    const ownerMember = getActiveSquadMember(squad, squad.owner);
    if (ownerMember) {
      ownerMember.positionTitle = trimmedLeaderRole;
    }
  }

  if (body.name !== undefined) {
    squad.name = body.name.trim();
    if (!body.initials) {
      squad.initials = squad.name
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
  }
  if (body.initials !== undefined) squad.initials = body.initials.trim().toUpperCase().slice(0, 2);
  if (body.description !== undefined) squad.description = body.description.trim();
  if (body.logo !== undefined) squad.logo = body.logo;
  if (body.projectTitle !== undefined) squad.projectTitle = body.projectTitle.trim();
  if (body.projectDescription !== undefined) squad.projectDescription = body.projectDescription.trim();
  if (body.category !== undefined) squad.category = body.category;
  if (Array.isArray(body.technologies)) squad.technologies = body.technologies;
  if (body.expectedOutcome !== undefined) squad.expectedOutcome = body.expectedOutcome.trim();
  if (body.requiredSkills !== undefined) {
    squad.requiredSkills = normalizeRequiredSkills(body.requiredSkills);
  }
  if (Array.isArray(body.requiredRoles)) {
    const candidateRoles = normalizeAndSyncRoleSlots({
      requiredRoles: body.requiredRoles,
      members: squad.members,
      ownerId: squad.owner,
      leaderRole: squad.leaderRole,
      maximumMembers: nextMaxMembers,
    });
    const totalSlots = candidateRoles.reduce((sum, r) => sum + (Number(r.slots) || 1), 0);
    if (totalSlots > nextMaxMembers) {
      throw new ApiError(
        400,
        `Total role slots (${totalSlots}) cannot exceed maximum squad members (${nextMaxMembers}).`
      );
    }
    squad.requiredRoles = candidateRoles;
  }
  if (body.collaborationMode !== undefined) squad.collaborationMode = body.collaborationMode;
  if (body.preferredExperience !== undefined) squad.preferredExperience = body.preferredExperience;
  if (body.duration !== undefined) squad.duration = body.duration;
  if (body.hackathonParticipation !== undefined) {
    squad.hackathonParticipation = Boolean(body.hackathonParticipation);
  }
  if (body.visibility !== undefined) {
    squad.visibility = isFullAfterUpdate ? body.visibility : 'public';
  }
  if (body.status !== undefined) squad.status = body.status;

  await squad.save();
  await populateSquadRelations(squad);

  return sendSuccess(res, 200, 'Squad updated successfully.', {
    squad: serializeSquad(squad, req.user._id),
  });
});

export const deleteSquad = asyncHandler(async (req, res) => {
  const squad = await Squad.findById(req.params.id);
  if (!squad) {
    throw new ApiError(404, 'Squad not found.');
  }

  if (squad.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the squad owner can delete this squad.');
  }

  await Promise.all([
    JoinRequest.deleteMany({ squad: squad._id }),
    Invitation.deleteMany({ squad: squad._id }),
    squad.deleteOne(),
  ]);

  return sendSuccess(res, 200, 'Squad deleted successfully.', null);
});
