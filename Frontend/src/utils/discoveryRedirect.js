export const DISCOVERY_ROLE_OPTIONS = [
  'All',
  'Frontend Engineer',
  'Backend Architect',
  'AI/ML Engineer',
  'UI/UX Designer',
  'DevOps Engineer',
  'AI-Native Builder',
  'Full-Stack Developer',
  'Mobile Developer',
];

export const SKILL_TO_ROLE_OPTION = {
  Frontend: 'Frontend Engineer',
  Backend: 'Backend Architect',
  'AI/ML': 'AI/ML Engineer',
  'UI/UX': 'UI/UX Designer',
  DevOps: 'DevOps Engineer',
  'Vibe Coding': 'AI-Native Builder',
};

export const SKILL_TO_MIN_QUERY_KEY = {
  Frontend: 'minFrontend',
  Backend: 'minBackend',
  'AI/ML': 'minAiMl',
  'UI/UX': 'minUiUx',
  DevOps: 'minDevOps',
  'Vibe Coding': 'minVibeCoding',
};

export function resolveDiscoveryRoleOption(roleName = '', skillAxis = '') {
  const normalized = String(roleName || '').trim().toLowerCase();

  const exact = DISCOVERY_ROLE_OPTIONS.find((opt) => opt.toLowerCase() === normalized);
  if (exact && exact !== 'All') return exact;

  if (/\b(full[-\s]?stack)\b/i.test(normalized)) return 'Full-Stack Developer';
  if (/\b(mobile|ios|android|flutter|react native)\b/i.test(normalized)) return 'Mobile Developer';
  if (/\b(frontend|front-end|react|vue|angular|next)\b/i.test(normalized)) {
    return 'Frontend Engineer';
  }
  if (/\b(backend|back-end|api|server|node|express|django|database)\b/i.test(normalized)) {
    return 'Backend Architect';
  }
  if (/\b(ai\/ml|ai|ml|llm)\b|machine learning|data science/i.test(normalized)) {
    return 'AI/ML Engineer';
  }
  if (/\b(ui\/ux|ui|ux|figma|design)\b/i.test(normalized)) return 'UI/UX Designer';
  if (/\b(devops|cloud|infra|docker|kubernetes|sre)\b/i.test(normalized)) {
    return 'DevOps Engineer';
  }
  if (/\b(vibe|prompt)\b|ai-native/i.test(normalized)) return 'AI-Native Builder';

  if (skillAxis && SKILL_TO_ROLE_OPTION[skillAxis]) {
    return SKILL_TO_ROLE_OPTION[skillAxis];
  }
  return 'All';
}

export function resolveSkillAxisForRole(roleName = '', skillAxis = '') {
  if (skillAxis && SKILL_TO_MIN_QUERY_KEY[skillAxis]) {
    return skillAxis;
  }

  const resolvedRole = resolveDiscoveryRoleOption(roleName, '');
  const roleEntry = Object.entries(SKILL_TO_ROLE_OPTION).find(
    ([, roleLabel]) => roleLabel === resolvedRole
  );
  return roleEntry ? roleEntry[0] : '';
}

export function buildRoleDiscoveryUrl({ squad, roleSlot }) {
  const params = new URLSearchParams();

  const roleName = String(roleSlot?.role || '').trim();
  const skillAxis = resolveSkillAxisForRole(roleName, String(roleSlot?.skill || '').trim());

  if (squad?.id) params.set('inviteSquadId', String(squad.id));
  if (squad?.name) params.set('inviteSquadName', String(squad.name));
  if (roleName) params.set('inviteRole', roleName);

  // Keep Select Role at "All" so developers with qualifying skills are not excluded by role label
  const skillQueryKey = SKILL_TO_MIN_QUERY_KEY[skillAxis];
  if (skillQueryKey) {
    params.set(skillQueryKey, '5');
  }

  if (squad?.targetNetwork === 'within_university') {
    if (squad?.universityId) params.set('universityId', String(squad.universityId));
    if (squad?.universityName) params.set('universityName', String(squad.universityName));
  }

  const minFemale = Number(squad?.minFemaleMembers || 0);
  const currentFemale = Number(squad?.femaleMemberCount || 0);
  if (minFemale > 0 && currentFemale < minFemale) {
    params.set('gender', 'female');
  }

  const queryString = params.toString();
  return queryString ? `/discovery?${queryString}` : '/discovery';
}
