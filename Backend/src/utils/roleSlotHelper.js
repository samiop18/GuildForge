const ROLE_SKILL_HINTS = [
  { keywords: ['ui', 'ux', 'design', 'figma', 'product design'], skill: 'UI/UX' },
  { keywords: ['ai', 'ml', 'data', 'llm', 'rag', 'vision', 'nlp'], skill: 'AI/ML' },
  { keywords: ['devops', 'cloud', 'infra', 'sre', 'k8s', 'docker'], skill: 'DevOps' },
  { keywords: ['back', 'api', 'server', 'db', 'database', 'node', 'python'], skill: 'Backend' },
  { keywords: ['vibe', 'prompt', 'agent'], skill: 'Vibe Coding' },
];

export function inferSkillFromRole(roleTitle = '') {
  const lower = String(roleTitle).toLowerCase();
  for (const hint of ROLE_SKILL_HINTS) {
    if (hint.keywords.some((kw) => lower.includes(kw))) {
      return hint.skill;
    }
  }
  return 'Frontend';
}

function getMemberId(member) {
  if (!member?.userId) return '';
  return member.userId._id ? member.userId._id.toString() : member.userId.toString();
}

/**
 * Ensures the squad always retains a dedicated Leader Slot synced to `leaderRole`,
 * preserves slot counts, and recomputes `filledSlots` + `status` from active members.
 */
export function normalizeAndSyncRoleSlots({
  requiredRoles = [],
  members = [],
  ownerId = '',
  leaderRole = 'Squad Lead',
  maximumMembers = 4,
} = {}) {
  const resolvedLeaderRole = (leaderRole || '').trim() || 'Squad Lead';
  const normalizedOwnerId = ownerId?._id ? ownerId._id.toString() : ownerId?.toString() || '';

  const activeMembers = (members || []).filter((m) => m.membershipStatus === 'active');
  const otherMembers = activeMembers.filter((m) => getMemberId(m) !== normalizedOwnerId);

  const sanitized = (Array.isArray(requiredRoles) ? requiredRoles : [])
    .map((item) => {
      const role = typeof item?.role === 'string' ? item.role.trim() : '';
      if (!role) return null;
      const slots = Math.max(1, Math.min(12, Number(item.slots) || 1));
      return {
        role,
        skill: (typeof item.skill === 'string' && item.skill.trim()) || inferSkillFromRole(role),
        slots,
        filledSlots: 0,
        isLeaderSlot: Boolean(item.isLeaderSlot),
        status: 'Open',
      };
    })
    .filter(Boolean);

  // Locate or insert the leader's dedicated initial slot
  let leaderIdx = sanitized.findIndex((r) => r.isLeaderSlot);
  if (leaderIdx === -1) {
    leaderIdx = sanitized.findIndex(
      (r) => r.role.toLowerCase() === resolvedLeaderRole.toLowerCase()
    );
  }

  if (leaderIdx === -1) {
    sanitized.unshift({
      role: resolvedLeaderRole,
      skill: inferSkillFromRole(resolvedLeaderRole),
      slots: 1,
      filledSlots: 1,
      isLeaderSlot: true,
      status: 'Filled',
    });
    leaderIdx = 0;
  } else {
    const existingLeader = sanitized[leaderIdx];
    sanitized[leaderIdx] = {
      ...existingLeader,
      role: resolvedLeaderRole,
      skill: existingLeader.skill || inferSkillFromRole(resolvedLeaderRole),
      slots: Math.max(1, existingLeader.slots || 1),
      isLeaderSlot: true,
    };
    if (leaderIdx > 0) {
      const [moved] = sanitized.splice(leaderIdx, 1);
      sanitized.unshift(moved);
      leaderIdx = 0;
    }
  }

  // Ensure only one entry is flagged as the leader slot
  for (let i = 1; i < sanitized.length; i += 1) {
    sanitized[i].isLeaderSlot = false;
  }

  // Owner occupies 1 seat in the leader slot (if owner is active)
  const hasActiveOwner =
    !normalizedOwnerId || activeMembers.some((m) => getMemberId(m) === normalizedOwnerId);
  if (hasActiveOwner) {
    sanitized[leaderIdx].filledSlots = 1;
  }

  // Count non-owner active members against matching role slots
  for (const member of otherMembers) {
    const pos = (member.positionTitle || '').trim().toLowerCase();
    if (!pos) continue;
    const match =
      sanitized.find((r) => r.role.toLowerCase() === pos && r.filledSlots < r.slots) ||
      sanitized.find((r) => r.role.toLowerCase() === pos);
    if (match && match.filledSlots < match.slots) {
      match.filledSlots += 1;
    }
  }

  for (const entry of sanitized) {
    entry.filledSlots = Math.min(entry.slots, Math.max(0, entry.filledSlots));
    entry.status = entry.filledSlots >= entry.slots ? 'Filled' : 'Open';
  }

  // Keep total allocated slots capped safely if maximumMembers was reduced manually outside controller
  const totalSlots = sanitized.reduce((acc, r) => acc + r.slots, 0);
  if (totalSlots > maximumMembers && sanitized.length === 1 && sanitized[0].isLeaderSlot) {
    sanitized[0].slots = Math.max(1, Math.min(sanitized[0].slots, maximumMembers));
    sanitized[0].filledSlots = Math.min(sanitized[0].slots, sanitized[0].filledSlots);
    sanitized[0].status = sanitized[0].filledSlots >= sanitized[0].slots ? 'Filled' : 'Open';
  }

  return sanitized;
}
