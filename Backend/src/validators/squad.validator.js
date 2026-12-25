import mongoose from 'mongoose';

const COLLAB_MODES = ['remote', 'onsite', 'hybrid'];
const VISIBILITY_OPTIONS = ['public', 'private'];
const TARGET_NETWORK_OPTIONS = ['within_university', 'any_university'];
const SQUAD_STATUSES = ['recruiting', 'full', 'active', 'completed', 'archived'];
const SKILL_KEYS = ['frontend', 'backend', 'aiMl', 'uiUx', 'devOps', 'vibeCoding'];

export function validateSquadIdParam(req) {
  const errors = [];
  if (!mongoose.isValidObjectId(req.params.id)) {
    errors.push({ field: 'id', message: 'Invalid squad ID.' });
  }
  return errors;
}

export function validateSquadRequestIdParam(req) {
  const errors = validateSquadIdParam(req);
  if (!mongoose.isValidObjectId(req.params.requestId)) {
    errors.push({ field: 'requestId', message: 'Invalid join request ID.' });
  }
  return errors;
}

export function validateSquadUserIdParam(req) {
  const errors = validateSquadIdParam(req);
  if (!mongoose.isValidObjectId(req.params.userId)) {
    errors.push({ field: 'userId', message: 'Invalid user ID.' });
  }
  return errors;
}

export function validateInvitationIdParam(req) {
  const errors = [];
  if (!mongoose.isValidObjectId(req.params.id)) {
    errors.push({ field: 'id', message: 'Invalid invitation ID.' });
  }
  return errors;
}

function validateRoleList(requiredRoles, maxMembers, errors) {
  if (requiredRoles === undefined) return;
  if (!Array.isArray(requiredRoles)) {
    errors.push({ field: 'requiredRoles', message: 'requiredRoles must be an array.' });
    return;
  }

  let totalSlots = 0;
  requiredRoles.forEach((item, idx) => {
    if (!item || typeof item !== 'object') {
      errors.push({ field: `requiredRoles[${idx}]`, message: 'Invalid role slot entry.' });
      return;
    }
    if (!item.role || typeof item.role !== 'string' || !item.role.trim() || item.role.trim().length > 80) {
      errors.push({
        field: `requiredRoles[${idx}].role`,
        message: 'Role title must be 1-80 characters.',
      });
    }
    const slots = item.slots !== undefined ? Number(item.slots) : 1;
    if (!Number.isInteger(slots) || slots < 1 || slots > 12) {
      errors.push({
        field: `requiredRoles[${idx}].slots`,
        message: 'Role slots must be an integer between 1 and 12.',
      });
    } else {
      totalSlots += slots;
    }
  });

  if (Number.isInteger(maxMembers) && totalSlots > maxMembers) {
    errors.push({
      field: 'requiredRoles',
      message: `Total role slots (${totalSlots}) cannot exceed maximum squad members (${maxMembers}).`,
    });
  }
}

export function validateCreateSquad(req) {
  const errors = [];
  const body = req.body || {};

  if (!body.name || typeof body.name !== 'string' || !body.name.trim()) {
    errors.push({ field: 'name', message: 'Squad name is required.' });
  } else if (body.name.trim().length > 80) {
    errors.push({ field: 'name', message: 'Squad name cannot exceed 80 characters.' });
  }

  if (body.description !== undefined && (typeof body.description !== 'string' || body.description.trim().length > 1000)) {
    errors.push({ field: 'description', message: 'Description cannot exceed 1000 characters.' });
  }

  if (!body.projectTitle || typeof body.projectTitle !== 'string' || !body.projectTitle.trim()) {
    errors.push({ field: 'projectTitle', message: 'Project title is required.' });
  } else if (body.projectTitle.trim().length > 120) {
    errors.push({ field: 'projectTitle', message: 'Project title cannot exceed 120 characters.' });
  }

  const maxMembers = body.maximumMembers !== undefined ? Number(body.maximumMembers) : 4;
  if (body.maximumMembers !== undefined && (!Number.isInteger(maxMembers) || maxMembers < 2 || maxMembers > 12)) {
    errors.push({ field: 'maximumMembers', message: 'maximumMembers must be an integer between 2 and 12.' });
  }

  if (body.minimumMembers !== undefined) {
    const minMembers = Number(body.minimumMembers);
    if (!Number.isInteger(minMembers) || minMembers < 1 || minMembers > maxMembers) {
      errors.push({
        field: 'minimumMembers',
        message: `minimumMembers must be an integer between 1 and ${maxMembers}.`,
      });
    }
  }

  if (body.minFemaleMembers !== undefined) {
    const minFemale = Number(body.minFemaleMembers);
    if (!Number.isInteger(minFemale) || minFemale < 0 || minFemale > maxMembers) {
      errors.push({
        field: 'minFemaleMembers',
        message: `minFemaleMembers must be an integer between 0 and ${maxMembers}.`,
      });
    }
  }

  if (body.targetNetwork !== undefined && !TARGET_NETWORK_OPTIONS.includes(body.targetNetwork)) {
    errors.push({
      field: 'targetNetwork',
      message: `targetNetwork must be one of: ${TARGET_NETWORK_OPTIONS.join(', ')}.`,
    });
  }

  if (
    body.universityId !== undefined &&
    body.universityId !== null &&
    body.universityId !== '' &&
    !mongoose.isValidObjectId(body.universityId)
  ) {
    errors.push({ field: 'universityId', message: 'Invalid university ID.' });
  }

  if (body.leaderRole !== undefined && (typeof body.leaderRole !== 'string' || !body.leaderRole.trim() || body.leaderRole.trim().length > 80)) {
    errors.push({ field: 'leaderRole', message: 'Leader role must be 1-80 characters.' });
  }

  validateRoleList(body.requiredRoles, maxMembers, errors);

  if (body.collaborationMode !== undefined && !COLLAB_MODES.includes(body.collaborationMode)) {
    errors.push({
      field: 'collaborationMode',
      message: `collaborationMode must be one of: ${COLLAB_MODES.join(', ')}.`,
    });
  }

  if (body.visibility !== undefined && !VISIBILITY_OPTIONS.includes(body.visibility)) {
    errors.push({
      field: 'visibility',
      message: `visibility must be one of: ${VISIBILITY_OPTIONS.join(', ')}.`,
    });
  }

  if (body.requiredSkills !== undefined && typeof body.requiredSkills === 'object' && body.requiredSkills !== null) {
    for (const key of SKILL_KEYS) {
      const val = body.requiredSkills[key];
      if (val !== undefined && (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 10)) {
        errors.push({
          field: `requiredSkills.${key}`,
          message: `${key} required skill score must be 0-10.`,
        });
      }
    }
  }

  return errors;
}

export function validateUpdateSquad(req) {
  const errors = [];
  const body = req.body || {};

  if (body.name !== undefined && (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 80)) {
    errors.push({ field: 'name', message: 'Squad name must be 1-80 characters.' });
  }

  if (
    body.projectTitle !== undefined &&
    (typeof body.projectTitle !== 'string' || !body.projectTitle.trim() || body.projectTitle.trim().length > 120)
  ) {
    errors.push({ field: 'projectTitle', message: 'Project title must be 1-120 characters.' });
  }

  if (body.description !== undefined && (typeof body.description !== 'string' || body.description.trim().length > 1000)) {
    errors.push({ field: 'description', message: 'Description cannot exceed 1000 characters.' });
  }

  if (body.maximumMembers !== undefined) {
    const max = Number(body.maximumMembers);
    if (!Number.isInteger(max) || max < 2 || max > 12) {
      errors.push({ field: 'maximumMembers', message: 'maximumMembers must be an integer between 2 and 12.' });
    }
  }

  if (body.minimumMembers !== undefined) {
    const min = Number(body.minimumMembers);
    if (!Number.isInteger(min) || min < 1 || min > 12) {
      errors.push({ field: 'minimumMembers', message: 'minimumMembers must be an integer between 1 and 12.' });
    }
  }

  if (body.minFemaleMembers !== undefined) {
    const minFemale = Number(body.minFemaleMembers);
    if (!Number.isInteger(minFemale) || minFemale < 0 || minFemale > 12) {
      errors.push({ field: 'minFemaleMembers', message: 'minFemaleMembers must be an integer between 0 and 12.' });
    }
  }

  if (body.targetNetwork !== undefined && !TARGET_NETWORK_OPTIONS.includes(body.targetNetwork)) {
    errors.push({
      field: 'targetNetwork',
      message: `targetNetwork must be one of: ${TARGET_NETWORK_OPTIONS.join(', ')}.`,
    });
  }

  if (
    body.universityId !== undefined &&
    body.universityId !== null &&
    body.universityId !== '' &&
    !mongoose.isValidObjectId(body.universityId)
  ) {
    errors.push({ field: 'universityId', message: 'Invalid university ID.' });
  }

  if (body.leaderRole !== undefined && (typeof body.leaderRole !== 'string' || !body.leaderRole.trim() || body.leaderRole.trim().length > 80)) {
    errors.push({ field: 'leaderRole', message: 'Leader role must be 1-80 characters.' });
  }

  const maxForRoles = body.maximumMembers !== undefined ? Number(body.maximumMembers) : undefined;
  validateRoleList(body.requiredRoles, maxForRoles, errors);

  if (body.collaborationMode !== undefined && !COLLAB_MODES.includes(body.collaborationMode)) {
    errors.push({
      field: 'collaborationMode',
      message: `collaborationMode must be one of: ${COLLAB_MODES.join(', ')}.`,
    });
  }

  if (body.visibility !== undefined && !VISIBILITY_OPTIONS.includes(body.visibility)) {
    errors.push({
      field: 'visibility',
      message: `visibility must be one of: ${VISIBILITY_OPTIONS.join(', ')}.`,
    });
  }

  if (body.status !== undefined && !SQUAD_STATUSES.includes(body.status)) {
    errors.push({
      field: 'status',
      message: `status must be one of: ${SQUAD_STATUSES.join(', ')}.`,
    });
  }

  if (body.ownerId !== undefined && !mongoose.isValidObjectId(body.ownerId)) {
    errors.push({ field: 'ownerId', message: 'Invalid owner user ID.' });
  }

  return errors;
}

export function validateJoinRequest(req) {
  const errors = [];
  const { role, intro, motivation } = req.body || {};

  if (role !== undefined && typeof role !== 'string') {
    errors.push({ field: 'role', message: 'Preferred role must be a text value.' });
  }
  if (!intro || typeof intro !== 'string' || !intro.trim()) {
    errors.push({ field: 'intro', message: 'Short introduction is required.' });
  }
  if (!motivation || typeof motivation !== 'string' || !motivation.trim()) {
    errors.push({ field: 'motivation', message: 'Motivation is required.' });
  }

  return errors;
}

export function validateInvitation(req) {
  const errors = [];
  const { userId, role } = req.body || {};

  if (!userId || !mongoose.isValidObjectId(userId)) {
    errors.push({ field: 'userId', message: 'Valid invitee userId is required.' });
  }
  if (role !== undefined && (typeof role !== 'string' || !role.trim())) {
    errors.push({ field: 'role', message: 'Role must be a non-empty string.' });
  }

  return errors;
}

export function validateMemberRoleUpdate(req) {
  const errors = [];
  const { role, positionTitle } = req.body || {};
  const allowedRoles = ['Owner', 'Admin', 'Member'];

  if (role !== undefined && !allowedRoles.includes(role)) {
    errors.push({
      field: 'role',
      message: `role must be one of: ${allowedRoles.join(', ')}.`,
    });
  }
  if (positionTitle !== undefined && (typeof positionTitle !== 'string' || !positionTitle.trim())) {
    errors.push({ field: 'positionTitle', message: 'positionTitle must be a non-empty string.' });
  }
  if (role === undefined && positionTitle === undefined) {
    errors.push({ field: 'role', message: 'Provide role or positionTitle to update.' });
  }

  return errors;
}
