export function computeInitials(name, fallback = 'GF') {
  if (!name || typeof name !== 'string') return fallback;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function mapApiSkillsToUi(apiSkills) {
  if (!apiSkills) return undefined;
  return {
    Frontend: apiSkills.frontend ?? 0,
    Backend: apiSkills.backend ?? 0,
    'AI/ML': apiSkills.aiMl ?? 0,
    'UI/UX': apiSkills.uiUx ?? 0,
    DevOps: apiSkills.devOps ?? 0,
    'Vibe Coding': apiSkills.vibeCoding ?? 0,
  };
}

export function mapUiSkillsToApi(uiSkills = {}) {
  return {
    frontend: Number(uiSkills.Frontend ?? uiSkills.frontend ?? 0),
    backend: Number(uiSkills.Backend ?? uiSkills.backend ?? 0),
    aiMl: Number(uiSkills['AI/ML'] ?? uiSkills.aiMl ?? 0),
    uiUx: Number(uiSkills['UI/UX'] ?? uiSkills.uiUx ?? 0),
    devOps: Number(uiSkills.DevOps ?? uiSkills.devOps ?? 0),
    vibeCoding: Number(uiSkills['Vibe Coding'] ?? uiSkills.vibeCoding ?? 0),
  };
}

export function mapApiTechnologiesToUi(apiTech = {}) {
  return {
    Frontend: apiTech.frontend || [],
    Backend: apiTech.backend || [],
    'AI/ML': apiTech.aiMl || [],
    'UI/UX': apiTech.uiUx || [],
    DevOps: apiTech.devOps || [],
    'Vibe Coding': apiTech.vibeCoding || [],
  };
}

export function mapUiTechnologiesToApi(uiTech = {}) {
  return {
    frontend: uiTech.Frontend || uiTech.frontend || [],
    backend: uiTech.Backend || uiTech.backend || [],
    aiMl: uiTech['AI/ML'] || uiTech.aiMl || [],
    uiUx: uiTech['UI/UX'] || uiTech.uiUx || [],
    devOps: uiTech.DevOps || uiTech.devOps || [],
    vibeCoding: uiTech['Vibe Coding'] || uiTech.vibeCoding || [],
  };
}

export function mapApiUserToUi(apiUser) {
  if (!apiUser) return null;
  const fullName = apiUser.fullName || apiUser.username || 'GuildForge Builder';
  const skillsHidden = apiUser.skills === undefined;

  return {
    id: apiUser.id,
    fullName,
    username: apiUser.username || 'builder',
    initials: computeInitials(fullName, 'GF'),
    email: apiUser.email || '',
    avatar: apiUser.avatar || apiUser.github?.avatarUrl || '',
    avatarPreset: 'lime-hex',
    intro: apiUser.bio || '',
    bio: apiUser.bio || '',
    location: apiUser.location || '',
    availability: apiUser.availability || '',
    experienceLevel: apiUser.experienceLevel || 'Intermediate',
    primarySpecialization: apiUser.specialization || 'Full-Stack Developer',
    secondarySpecialization: apiUser.secondarySpecialization || '',
    interests: apiUser.technicalInterests || [],
    preferredCategories: apiUser.preferredProjectCategories || [],
    collaborationPreferences: apiUser.collaborationPreferences || '',
    hackathonInterest: apiUser.hackathonInterest ?? true,
    skills: skillsHidden ? null : mapApiSkillsToUi(apiUser.skills),
    technologies: mapApiTechnologiesToUi(apiUser.technologies),
    portfolio: apiUser.portfolio,
    profileVisibility: apiUser.profileVisibility || {
      isPublic: true,
      showSkills: true,
      showPortfolio: true,
      showAvailability: true,
    },
    github: apiUser.github || null,
    githubId: apiUser.githubId || apiUser.github?.id || null,
    hasPassword: apiUser.hasPassword,
    gender: apiUser.gender || 'others',
    universityId: apiUser.universityId || null,
    university: apiUser.university || '',
    role: apiUser.role || 'user',
    isVerified: Boolean(apiUser.isVerified),
    createdAt: apiUser.createdAt,
  };
}

export function mapApiSquadToUi(apiSquad) {
  if (!apiSquad) return null;
  const members = (apiSquad.members || []).map((m) => ({
    userId: m.userId,
    role: m.role,
    positionTitle: m.positionTitle || 'Collaborator',
    joinedAt: m.joinedAt,
    user: m.user ? mapApiUserToUi(m.user) : null,
  }));

  const ownerProfile = apiSquad.owner ? mapApiUserToUi(apiSquad.owner) : null;

  return {
    id: apiSquad.id,
    name: apiSquad.name,
    initials: apiSquad.initials || computeInitials(apiSquad.name, 'SQ'),
    slug: apiSquad.slug,
    avatar: apiSquad.logo || '',
    logo: apiSquad.logo || '',
    description: apiSquad.description || '',
    projectTitle: apiSquad.projectTitle || '',
    projectDescription: apiSquad.projectDescription || apiSquad.description || '',
    category: apiSquad.category || 'AI/ML',
    technologies: apiSquad.technologies || [],
    expectedOutcome: apiSquad.expectedOutcome || 'Working MVP',
    leaderId: apiSquad.ownerId,
    leaderRole: apiSquad.leaderRole || ownerProfile?.role || 'Squad Lead',
    leaderName: ownerProfile?.fullName || 'Squad Lead',
    owner: ownerProfile,
    members,
    memberIds: members.map((m) => m.userId),
    maxSize: apiSquad.maximumMembers || 4,
    maximumMembers: apiSquad.maximumMembers || 4,
    minimumMembers: apiSquad.minimumMembers ?? 2,
    minFemaleMembers: apiSquad.minFemaleMembers ?? 0,
    femaleMemberCount: apiSquad.femaleMemberCount ?? members.filter((m) => m.user?.gender === 'female').length,
    isFull: apiSquad.isFull ?? members.length >= (apiSquad.maximumMembers || 4),
    targetNetwork: apiSquad.targetNetwork || 'any_university',
    universityId: apiSquad.universityId || null,
    universityName: apiSquad.universityName || '',
    openRoles: apiSquad.requiredRoles || [],
    requiredRoles: apiSquad.requiredRoles || [],
    totalAllocatedSlots: apiSquad.totalAllocatedSlots ?? 1,
    remainingUnassignedSlots: apiSquad.remainingUnassignedSlots ?? Math.max(0, (apiSquad.maximumMembers || 4) - 1),
    requiredSkills: mapApiSkillsToUi(apiSquad.requiredSkills) || {
      Frontend: 5,
      Backend: 5,
      'AI/ML': 5,
      'UI/UX': 5,
      DevOps: 5,
      'Vibe Coding': 5,
    },
    collaborationMode: apiSquad.collaborationMode || 'remote',
    remote: (apiSquad.collaborationMode || 'remote') === 'remote',
    visibility: apiSquad.visibility || 'public',
    status: apiSquad.status || 'recruiting',
    preferredExperience: apiSquad.preferredExperience || 'Intermediate',
    duration: apiSquad.duration || '4 Weeks',
    hackathonParticipation: apiSquad.hackathonParticipation ?? true,
    isCreatedByMe: Boolean(apiSquad.isOwner),
    isJoined: Boolean(apiSquad.isMember),
    myRole: apiSquad.myPositionTitle || apiSquad.myRole || null,
    myPermissionRole: apiSquad.myRole || null,
    createdAt: apiSquad.createdAt,
  };
}
