import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { resolveOrCreateUniversity } from '../utils/universityResolver.js';
import { serializePrivateUser, serializePublicUser } from '../utils/userSerializer.js';

const PROTECTED_ACCOUNT_FIELDS = [
  'role',
  'isVerified',
  'isActive',
  'password',
  'passwordResetTokenHash',
  'passwordResetExpiresAt',
];

const ALLOWED_PROFILE_FIELDS = [
  'fullName',
  'bio',
  'location',
  'avatar',
  'specialization',
  'secondarySpecialization',
  'experienceLevel',
  'technicalInterests',
  'preferredProjectCategories',
  'collaborationPreferences',
  'availability',
  'technologies',
  'profileVisibility',
  'githubId',
  'gender',
];

export const getMyProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'User profile retrieved.', {
    user: serializePrivateUser(req.user),
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const body = req.body || {};

  const attemptedProtected = PROTECTED_ACCOUNT_FIELDS.filter((field) => field in body);
  if (attemptedProtected.length > 0) {
    throw new ApiError(
      403,
      `Protected account fields cannot be modified: ${attemptedProtected.join(', ')}.`
    );
  }

  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (body[field] === undefined) continue;

    if (field === 'technologies' && typeof body.technologies === 'object') {
      req.user.technologies = {
        frontend: body.technologies.frontend ?? req.user.technologies?.frontend ?? [],
        backend: body.technologies.backend ?? req.user.technologies?.backend ?? [],
        aiMl: body.technologies.aiMl ?? req.user.technologies?.aiMl ?? [],
        uiUx: body.technologies.uiUx ?? req.user.technologies?.uiUx ?? [],
        devOps: body.technologies.devOps ?? req.user.technologies?.devOps ?? [],
        vibeCoding: body.technologies.vibeCoding ?? req.user.technologies?.vibeCoding ?? [],
      };
    } else if (field === 'profileVisibility' && typeof body.profileVisibility === 'object') {
      req.user.profileVisibility = {
        isPublic: body.profileVisibility.isPublic ?? req.user.profileVisibility?.isPublic ?? true,
        showSkills:
          body.profileVisibility.showSkills ?? req.user.profileVisibility?.showSkills ?? true,
        showPortfolio:
          body.profileVisibility.showPortfolio ?? req.user.profileVisibility?.showPortfolio ?? true,
        showAvailability:
          body.profileVisibility.showAvailability ??
          req.user.profileVisibility?.showAvailability ??
          true,
      };
    } else if (field === 'githubId') {
      req.user.githubId =
        typeof body.githubId === 'string' && body.githubId.trim()
          ? body.githubId.trim()
          : undefined;
    } else {
      req.user[field] = body[field];
    }
  }

  if (body.universityId !== undefined || body.university !== undefined) {
    const rawUniName = typeof body.university === 'string' ? body.university.trim() : '';
    const rawUniId = body.universityId;

    if (!rawUniId && !rawUniName) {
      req.user.universityId = null;
      req.user.university = '';
    } else {
      const resolvedUniversity = await resolveOrCreateUniversity({
        universityId: rawUniId,
        universityName: rawUniName,
      });
      if (resolvedUniversity) {
        req.user.universityId = resolvedUniversity._id;
        req.user.university = resolvedUniversity.name;
      } else if (rawUniName) {
        req.user.university = rawUniName;
      }
    }
  }

  if (body.fullName !== undefined) {
    req.user.name = body.fullName.trim();
  }

  await req.user.save();

  return sendSuccess(res, 200, 'Profile updated successfully.', {
    user: serializePrivateUser(req.user),
  });
});

export const updateMySkills = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const payload = body.skills && typeof body.skills === 'object' ? body.skills : body;

  const current = req.user.skills || {};
  req.user.skills = {
    frontend: payload.frontend ?? current.frontend ?? 0,
    backend: payload.backend ?? current.backend ?? 0,
    aiMl: payload.aiMl ?? payload.aiml ?? current.aiMl ?? 0,
    uiUx: payload.uiUx ?? payload.uiux ?? current.uiUx ?? 0,
    devOps: payload.devOps ?? payload.devops ?? current.devOps ?? 0,
    vibeCoding: payload.vibeCoding ?? current.vibeCoding ?? 0,
  };

  if (body.technologies && typeof body.technologies === 'object') {
    req.user.technologies = {
      frontend: body.technologies.frontend ?? req.user.technologies?.frontend ?? [],
      backend: body.technologies.backend ?? req.user.technologies?.backend ?? [],
      aiMl: body.technologies.aiMl ?? req.user.technologies?.aiMl ?? [],
      uiUx: body.technologies.uiUx ?? req.user.technologies?.uiUx ?? [],
      devOps: body.technologies.devOps ?? req.user.technologies?.devOps ?? [],
      vibeCoding: body.technologies.vibeCoding ?? req.user.technologies?.vibeCoding ?? [],
    };
  }

  await req.user.save();

  return sendSuccess(res, 200, 'Skill matrix updated successfully.', {
    user: serializePrivateUser(req.user),
  });
});

export const updateMyAvailability = asyncHandler(async (req, res) => {
  const { availability, showAvailability } = req.body;
  req.user.availability = availability;

  if (typeof showAvailability === 'boolean') {
    req.user.profileVisibility = {
      ...req.user.profileVisibility,
      showAvailability,
    };
  }

  await req.user.save();

  return sendSuccess(res, 200, 'Availability updated successfully.', {
    user: serializePrivateUser(req.user),
  });
});

export const addPortfolioProject = asyncHandler(async (req, res) => {
  const { title, description, technologies, githubUrl, liveUrl, category, status } = req.body;

  req.user.portfolio.push({
    title: title.trim(),
    description: description?.trim() || '',
    technologies: technologies || [],
    githubUrl: githubUrl?.trim() || '',
    liveUrl: liveUrl?.trim() || '',
    category: category?.trim() || '',
    status: status || 'Completed',
  });

  await req.user.save();
  const createdProject = req.user.portfolio[req.user.portfolio.length - 1];

  return sendSuccess(res, 201, 'Portfolio project added.', {
    project: {
      id: createdProject._id.toString(),
      title: createdProject.title,
      description: createdProject.description,
      technologies: createdProject.technologies,
      githubUrl: createdProject.githubUrl,
      liveUrl: createdProject.liveUrl,
      category: createdProject.category,
      status: createdProject.status,
    },
    user: serializePrivateUser(req.user),
  });
});

export const updatePortfolioProject = asyncHandler(async (req, res) => {
  const project = req.user.portfolio.id(req.params.projectId);
  if (!project) {
    throw new ApiError(404, 'Portfolio project not found.');
  }

  const { title, description, technologies, githubUrl, liveUrl, category, status } = req.body;
  if (title !== undefined) project.title = title.trim();
  if (description !== undefined) project.description = description.trim();
  if (technologies !== undefined) project.technologies = technologies;
  if (githubUrl !== undefined) project.githubUrl = githubUrl.trim();
  if (liveUrl !== undefined) project.liveUrl = liveUrl.trim();
  if (category !== undefined) project.category = category.trim();
  if (status !== undefined) project.status = status;

  await req.user.save();

  return sendSuccess(res, 200, 'Portfolio project updated.', {
    project: {
      id: project._id.toString(),
      title: project.title,
      description: project.description,
      technologies: project.technologies,
      githubUrl: project.githubUrl,
      liveUrl: project.liveUrl,
      category: project.category,
      status: project.status,
    },
    user: serializePrivateUser(req.user),
  });
});

export const deletePortfolioProject = asyncHandler(async (req, res) => {
  const project = req.user.portfolio.id(req.params.projectId);
  if (!project) {
    throw new ApiError(404, 'Portfolio project not found.');
  }

  project.deleteOne();
  await req.user.save();

  return sendSuccess(res, 200, 'Portfolio project deleted.', {
    user: serializePrivateUser(req.user),
  });
});

export const getPublicProfileByUsername = asyncHandler(async (req, res) => {
  const normalizedUsername = req.params.username.trim().toLowerCase();
  const user = await User.findOne({ username: normalizedUsername, isActive: true });

  if (!user) {
    throw new ApiError(404, 'Developer profile not found.');
  }

  const isOwnerOrAdmin =
    req.user && (req.user._id.equals(user._id) || req.user.role === 'admin');

  if (user.profileVisibility?.isPublic === false && !isOwnerOrAdmin) {
    throw new ApiError(403, 'This developer profile is private.');
  }

  return sendSuccess(res, 200, 'Public developer profile retrieved.', {
    user: serializePublicUser(user),
  });
});

export const getAdminOverview = asyncHandler(async (req, res) => {
  const [totalUsers, activeUsers, verifiedUsers] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ isVerified: true }),
  ]);

  return sendSuccess(res, 200, 'Admin user overview retrieved.', {
    totalUsers,
    activeUsers,
    verifiedUsers,
  });
});
