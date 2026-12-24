import { User } from '../models/User.js';
import {
  buildGitHubSubdocument,
  fetchGitHubUser,
  fetchPublicRepositories,
} from '../services/github.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeGitHubProfile, serializePrivateUser } from '../utils/userSerializer.js';

export const getGitHubProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user?.github?.id) {
    throw new ApiError(404, 'No GitHub account is connected to this profile.');
  }

  return sendSuccess(res, 200, 'GitHub profile retrieved.', {
    github: serializeGitHubProfile(user.github),
  });
});

export const getGitHubRepositories = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+github.accessToken');
  if (!user?.github?.id || !user.github.username) {
    throw new ApiError(404, 'Connect your GitHub account before fetching repositories.');
  }

  const page = Number(req.query.page) || 1;
  const perPage = Number(req.query.limit) || 12;

  const repositories = await fetchPublicRepositories({
    accessToken: user.github.accessToken,
    username: user.github.username,
    perPage,
    page,
  });

  return sendSuccess(res, 200, 'Public GitHub repositories retrieved.', {
    username: user.github.username,
    repositories,
  });
});

export const syncGitHubProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+github.accessToken');
  if (!user?.github?.id) {
    throw new ApiError(404, 'No GitHub account is connected to sync.');
  }
  if (!user.github.accessToken) {
    throw new ApiError(401, 'GitHub session token missing. Please reconnect your GitHub account.');
  }

  const ghUser = await fetchGitHubUser(user.github.accessToken);

  if (String(ghUser.id) !== String(user.github.id)) {
    throw new ApiError(409, 'Connected GitHub identity mismatch.');
  }

  user.github = buildGitHubSubdocument(ghUser, user.github.accessToken, user.github.connectedAt);

  const overwriteProfile = req.body?.overwriteProfile === true;
  if (overwriteProfile || !user.avatar) {
    user.avatar = ghUser.avatar_url || user.avatar;
  }
  if (overwriteProfile || !user.bio) {
    user.bio = ghUser.bio || user.bio;
  }
  if (overwriteProfile || !user.location) {
    user.location = ghUser.location || user.location;
  }

  await user.save();

  return sendSuccess(res, 200, 'GitHub profile synchronized.', {
    github: serializeGitHubProfile(user.github),
    user: serializePrivateUser(user),
  });
});

export const disconnectGitHub = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password +github.accessToken');
  if (!user?.github?.id && !user?.githubId) {
    throw new ApiError(404, 'No GitHub account is connected.');
  }

  if (!user.password) {
    throw new ApiError(
      400,
      'Please set an account password before disconnecting GitHub so you do not lose account access.'
    );
  }

  user.github = undefined;
  user.githubId = undefined;
  await user.save();

  return sendSuccess(res, 200, 'GitHub account disconnected.', {
    user: serializePrivateUser(user),
  });
});
