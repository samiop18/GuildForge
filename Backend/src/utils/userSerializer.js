function resolveUniversityId(doc) {
  if (!doc.universityId) return null;
  if (typeof doc.universityId === 'object' && doc.universityId._id) {
    return doc.universityId._id.toString();
  }
  return doc.universityId.toString();
}

function resolveUniversityName(doc) {
  if (doc.universityId && typeof doc.universityId === 'object' && doc.universityId.name) {
    return doc.universityId.name;
  }
  return doc.university || '';
}

function resolveSkillScores(doc) {
  const canonical = doc.skills || {};
  const legacy = doc.skillMatrix || {};

  return {
    frontend: canonical.frontend ?? legacy.frontend ?? 0,
    backend: canonical.backend ?? legacy.backend ?? 0,
    aiMl: canonical.aiMl ?? legacy.aiml ?? 0,
    uiUx: canonical.uiUx ?? legacy.uiux ?? 0,
    devOps: canonical.devOps ?? legacy.devops ?? 0,
    vibeCoding: canonical.vibeCoding ?? legacy.vibeCoding ?? 0,
  };
}

export function serializeGitHubProfile(github) {
  if (!github || !github.id) return null;

  return {
    id: github.id,
    username: github.username || '',
    avatarUrl: github.avatarUrl || '',
    profileUrl: github.profileUrl || '',
    bio: github.bio || '',
    publicRepos: github.publicRepos ?? 0,
    followers: github.followers ?? 0,
    following: github.following ?? 0,
    connectedAt: github.connectedAt || null,
    lastSyncedAt: github.lastSyncedAt || null,
  };
}

export function serializePrivateUser(user) {
  if (!user) return null;
  const doc = typeof user.toObject === 'function' ? user.toObject() : user;

  return {
    id: doc._id?.toString(),
    fullName: doc.fullName || doc.name || '',
    username: doc.username || null,
    email: doc.email,
    avatar: doc.avatar || '',
    bio: doc.bio || '',
    location: doc.location || '',
    githubId: doc.githubId || doc.github?.id || null,
    github: serializeGitHubProfile(doc.github),
    hasPassword: Boolean(user._hasPassword ?? doc._hasPassword ?? doc.password),
    universityId: resolveUniversityId(doc),
    university: resolveUniversityName(doc),
    gender: doc.gender || 'others',
    specialization: doc.specialization || '',
    secondarySpecialization: doc.secondarySpecialization || '',
    experienceLevel: doc.experienceLevel || 'Intermediate',
    technicalInterests: doc.technicalInterests || [],
    preferredProjectCategories: doc.preferredProjectCategories || [],
    collaborationPreferences: doc.collaborationPreferences || '',
    availability: doc.availability || 'Available',
    hackathonInterest: doc.hackathonInterest ?? true,
    skills: resolveSkillScores(doc),
    technologies: {
      frontend: doc.technologies?.frontend || [],
      backend: doc.technologies?.backend || [],
      aiMl: doc.technologies?.aiMl || [],
      uiUx: doc.technologies?.uiUx || [],
      devOps: doc.technologies?.devOps || [],
      vibeCoding: doc.technologies?.vibeCoding || [],
    },
    portfolio: (doc.portfolio || []).map((item) => ({
      id: item._id?.toString(),
      title: item.title,
      description: item.description || '',
      technologies: item.technologies || [],
      githubUrl: item.githubUrl || '',
      liveUrl: item.liveUrl || '',
      category: item.category || '',
      status: item.status || 'Completed',
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    })),
    profileVisibility: {
      isPublic: doc.profileVisibility?.isPublic ?? true,
      showSkills: doc.profileVisibility?.showSkills ?? true,
      showPortfolio: doc.profileVisibility?.showPortfolio ?? true,
      showAvailability: doc.profileVisibility?.showAvailability ?? true,
    },
    role: doc.role || 'user',
    isVerified: Boolean(doc.isVerified),
    isActive: doc.isActive ?? true,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export function serializePublicUser(user) {
  if (!user) return null;
  const doc = typeof user.toObject === 'function' ? user.toObject() : user;
  const visibility = doc.profileVisibility || {};

  const publicProfile = {
    id: doc._id?.toString(),
    fullName: doc.fullName || doc.name || '',
    username: doc.username || null,
    avatar: doc.avatar || '',
    bio: doc.bio || '',
    location: doc.location || '',
    gender: doc.gender || 'others',
    universityId: resolveUniversityId(doc),
    university: resolveUniversityName(doc),
    github: serializeGitHubProfile(doc.github),
    specialization: doc.specialization || '',
    secondarySpecialization: doc.secondarySpecialization || '',
    experienceLevel: doc.experienceLevel || 'Intermediate',
    technicalInterests: doc.technicalInterests || [],
    preferredProjectCategories: doc.preferredProjectCategories || [],
    collaborationPreferences: doc.collaborationPreferences || '',
    hackathonInterest: doc.hackathonInterest ?? true,
    technologies: {
      frontend: doc.technologies?.frontend || [],
      backend: doc.technologies?.backend || [],
      aiMl: doc.technologies?.aiMl || [],
      uiUx: doc.technologies?.uiUx || [],
      devOps: doc.technologies?.devOps || [],
      vibeCoding: doc.technologies?.vibeCoding || [],
    },
    createdAt: doc.createdAt,
  };

  if (visibility.showAvailability ?? true) {
    publicProfile.availability = doc.availability || 'Available';
  }

  if (visibility.showSkills ?? true) {
    publicProfile.skills = resolveSkillScores(doc);
  }

  if (visibility.showPortfolio ?? true) {
    publicProfile.portfolio = (doc.portfolio || []).map((item) => ({
      id: item._id?.toString(),
      title: item.title,
      description: item.description || '',
      technologies: item.technologies || [],
      githubUrl: item.githubUrl || '',
      liveUrl: item.liveUrl || '',
      category: item.category || '',
      status: item.status || 'Completed',
    }));
  }

  return publicProfile;
}
