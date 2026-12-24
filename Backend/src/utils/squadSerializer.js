import { serializePublicUser } from './userSerializer.js';

export function serializeSquadMember(member) {
  const userObj = member.userId;
  const isPopulated = userObj && typeof userObj === 'object' && ('email' in userObj || 'fullName' in userObj || 'name' in userObj);
  const publicUser = isPopulated ? serializePublicUser(userObj) : null;

  return {
    userId: isPopulated ? userObj._id.toString() : userObj?.toString(),
    role: member.role,
    positionTitle: member.positionTitle || 'Collaborator',
    joinedAt: member.joinedAt,
    membershipStatus: member.membershipStatus,
    user: publicUser,
  };
}

export function serializeSquad(squad, currentUserId = null) {
  if (!squad) return null;
  const doc = typeof squad.toObject === 'function' ? squad.toObject() : squad;
  const ownerObj = doc.owner;
  const ownerIsPopulated =
    ownerObj && typeof ownerObj === 'object' && ('fullName' in ownerObj || 'name' in ownerObj || 'username' in ownerObj);

  const ownerId = ownerIsPopulated ? ownerObj._id.toString() : ownerObj?.toString();
  const activeMembers = (doc.members || []).filter((m) => m.membershipStatus === 'active');

  const serializedMembers = activeMembers.map(serializeSquadMember);
  const currentMembership = currentUserId
    ? serializedMembers.find((m) => m.userId === currentUserId.toString())
    : null;
  const ownerMembership = serializedMembers.find((m) => m.userId === ownerId);

  const uniObj = doc.university;
  const uniIsPopulated = uniObj && typeof uniObj === 'object' && 'name' in uniObj;
  const universityId = uniIsPopulated ? uniObj._id.toString() : uniObj?.toString() || null;
  const universityName = uniIsPopulated ? uniObj.name : doc.universityName || '';

  const femaleMemberCount = serializedMembers.filter((m) => m.user?.gender === 'female').length;
  const maxMembers = doc.maximumMembers || 4;
  const isFull = serializedMembers.length >= maxMembers;

  const leaderRole = doc.leaderRole || ownerMembership?.positionTitle || 'Squad Lead';
  const normalizedRoles = (doc.requiredRoles || []).map((r) => {
    const slots = Math.max(1, Number(r.slots) || 1);
    const filledSlots = Math.min(
      slots,
      Math.max(0, r.filledSlots ?? (r.status === 'Filled' ? slots : 0))
    );
    return {
      role: r.role,
      skill: r.skill || 'Frontend',
      slots,
      filledSlots,
      isLeaderSlot: Boolean(r.isLeaderSlot),
      status: filledSlots >= slots ? 'Filled' : 'Open',
    };
  });

  if (!normalizedRoles.some((r) => r.isLeaderSlot)) {
    normalizedRoles.unshift({
      role: leaderRole,
      skill: 'Frontend',
      slots: 1,
      filledSlots: 1,
      isLeaderSlot: true,
      status: 'Filled',
    });
  }

  const totalAllocatedSlots = normalizedRoles.reduce((sum, r) => sum + r.slots, 0);
  const remainingUnassignedSlots = Math.max(0, maxMembers - totalAllocatedSlots);

  return {
    id: doc._id.toString(),
    name: doc.name,
    initials: doc.initials || doc.name.slice(0, 2).toUpperCase(),
    slug: doc.slug,
    description: doc.description || '',
    logo: doc.logo || '',
    owner: ownerIsPopulated ? serializePublicUser(ownerObj) : { id: ownerId },
    ownerId,
    leaderRole,
    members: serializedMembers,
    activeMemberCount: serializedMembers.length,
    femaleMemberCount,
    isFull,
    projectTitle: doc.projectTitle,
    projectDescription: doc.projectDescription || '',
    category: doc.category || 'AI/ML',
    technologies: doc.technologies || [],
    expectedOutcome: doc.expectedOutcome || 'Working MVP',
    requiredSkills: {
      frontend: doc.requiredSkills?.frontend ?? 5,
      backend: doc.requiredSkills?.backend ?? 5,
      aiMl: doc.requiredSkills?.aiMl ?? 5,
      uiUx: doc.requiredSkills?.uiUx ?? 5,
      devOps: doc.requiredSkills?.devOps ?? 5,
      vibeCoding: doc.requiredSkills?.vibeCoding ?? 5,
    },
    requiredRoles: normalizedRoles,
    totalAllocatedSlots,
    remainingUnassignedSlots,
    maximumMembers: maxMembers,
    minimumMembers: doc.minimumMembers ?? 2,
    minFemaleMembers: doc.minFemaleMembers ?? 0,
    targetNetwork: doc.targetNetwork || 'any_university',
    universityId,
    universityName,
    collaborationMode: doc.collaborationMode || 'remote',
    preferredExperience: doc.preferredExperience || 'Intermediate',
    duration: doc.duration || '4 Weeks',
    hackathonParticipation: doc.hackathonParticipation ?? true,
    visibility: isFull ? doc.visibility || 'public' : 'public',
    status: doc.status || 'recruiting',
    isOwner: Boolean(currentUserId && ownerId === currentUserId.toString()),
    isMember: Boolean(currentMembership),
    myRole: currentMembership ? currentMembership.role : null,
    myPositionTitle: currentMembership ? currentMembership.positionTitle : null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}
