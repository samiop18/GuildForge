import { Team } from '../models/Team.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createTeam = asyncHandler(async (req, res) => {
  const { teamname, maxMembers, requirements } = req.body || {};

  if (!teamname || typeof teamname !== 'string' || !teamname.trim()) {
    throw new ApiError(422, 'Team name is required.');
  }

  const team = await Team.create({
    teamname: teamname.trim(),
    maxMembers: maxMembers || 5,
    owner: req.user._id,
    members: [
      {
        user: req.user._id,
        role: 'leader',
      },
    ],
    requirements: Array.isArray(requirements) ? requirements.map((r) => ({ role: r })) : [],
  });

  return sendSuccess(res, 201, 'Team created successfully.', { team });
});

export const joinTeamByCode = asyncHandler(async (req, res) => {
  const { inviteCode, role } = req.body || {};

  if (!inviteCode || typeof inviteCode !== 'string') {
    throw new ApiError(422, 'Invite code is required.');
  }

  const team = await Team.findOne({ inviteCode: inviteCode.trim().toUpperCase() });
  if (!team) {
    throw new ApiError(404, 'Team not found.');
  }

  if (team.members.length >= team.maxMembers) {
    throw new ApiError(400, `This squad is full (max ${team.maxMembers}).`);
  }

  const isAlreadyMember = team.members.some(
    (m) => m.user.toString() === req.user._id.toString()
  );
  if (isAlreadyMember) {
    throw new ApiError(409, 'You are already a member of this team.');
  }

  team.members.push({
    user: req.user._id,
    role: role || 'others',
  });
  await team.save();

  return sendSuccess(res, 200, 'You have joined the team successfully.', { team });
});

export const getTeamsCreatedByMe = asyncHandler(async (req, res) => {
  const teams = await Team.find({ owner: req.user._id })
    .populate('owner', 'fullName name username email avatar')
    .populate('members.user', 'fullName name username avatar');

  return sendSuccess(res, 200, 'Created teams retrieved.', { teams });
});

export const getTeamsByMember = asyncHandler(async (req, res) => {
  const teams = await Team.find({
    'members.user': req.user._id,
    owner: { $ne: req.user._id },
  })
    .populate('owner', 'fullName name username avatar')
    .populate('members.user', 'fullName name username avatar university');

  return sendSuccess(res, 200, 'Joined teams retrieved.', { teams });
});

export const getAllTeams = asyncHandler(async (req, res) => {
  const teams = await Team.find()
    .populate('owner', 'fullName name username avatar')
    .populate('members.user', 'fullName name username avatar university')
    .sort({ teamname: 1 });

  return sendSuccess(res, 200, 'Teams retrieved.', {
    count: teams.length,
    teams,
  });
});
