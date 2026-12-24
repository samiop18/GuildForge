import mongoose from 'mongoose';

const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const GENDER_OPTIONS = ['male', 'female', 'others'];
const AVAILABILITY_OPTIONS = [
  'Available',
  'Evenings & Weekends',
  'Busy',
  'Open to Hackathons',
  'Not Available',
];
const PORTFOLIO_STATUSES = ['Idea', 'In Progress', 'Completed', 'Archived'];
const SKILL_DIMENSIONS = ['frontend', 'backend', 'aiMl', 'uiUx', 'devOps', 'vibeCoding'];

function isValidHttpUrl(value) {
  if (!value) return true;
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateUpdateProfile(req) {
  const errors = [];
  const body = req.body || {};

  if (body.fullName !== undefined) {
    if (typeof body.fullName !== 'string' || !body.fullName.trim() || body.fullName.trim().length > 80) {
      errors.push({ field: 'fullName', message: 'Full name must be 1-80 characters.' });
    }
  }

  if (body.bio !== undefined && (typeof body.bio !== 'string' || body.bio.length > 500)) {
    errors.push({ field: 'bio', message: 'Bio cannot exceed 500 characters.' });
  }

  if (body.location !== undefined && (typeof body.location !== 'string' || body.location.length > 100)) {
    errors.push({ field: 'location', message: 'Location cannot exceed 100 characters.' });
  }

  if (body.gender !== undefined && !GENDER_OPTIONS.includes(body.gender)) {
    errors.push({
      field: 'gender',
      message: `Gender must be one of: ${GENDER_OPTIONS.join(', ')}.`,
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

  if (body.university !== undefined && (typeof body.university !== 'string' || body.university.length > 160)) {
    errors.push({ field: 'university', message: 'University name cannot exceed 160 characters.' });
  }

  if (
    body.experienceLevel !== undefined &&
    !EXPERIENCE_LEVELS.includes(body.experienceLevel)
  ) {
    errors.push({
      field: 'experienceLevel',
      message: `Experience level must be one of: ${EXPERIENCE_LEVELS.join(', ')}.`,
    });
  }

  if (body.availability !== undefined && !AVAILABILITY_OPTIONS.includes(body.availability)) {
    errors.push({
      field: 'availability',
      message: `Availability must be one of: ${AVAILABILITY_OPTIONS.join(', ')}.`,
    });
  }

  for (const arrayField of ['technicalInterests', 'preferredProjectCategories']) {
    if (
      body[arrayField] !== undefined &&
      (!Array.isArray(body[arrayField]) ||
        body[arrayField].some((item) => typeof item !== 'string'))
    ) {
      errors.push({ field: arrayField, message: `${arrayField} must be an array of strings.` });
    }
  }

  if (body.technologies !== undefined) {
    if (typeof body.technologies !== 'object' || body.technologies === null || Array.isArray(body.technologies)) {
      errors.push({ field: 'technologies', message: 'Technologies must be an object keyed by skill dimension.' });
    } else {
      for (const [dim, list] of Object.entries(body.technologies)) {
        if (!SKILL_DIMENSIONS.includes(dim)) {
          errors.push({ field: `technologies.${dim}`, message: `Unsupported skill dimension: ${dim}.` });
        } else if (!Array.isArray(list) || list.some((t) => typeof t !== 'string')) {
          errors.push({ field: `technologies.${dim}`, message: `${dim} technologies must be an array of strings.` });
        }
      }
    }
  }

  if (body.profileVisibility !== undefined) {
    if (
      typeof body.profileVisibility !== 'object' ||
      body.profileVisibility === null ||
      Array.isArray(body.profileVisibility)
    ) {
      errors.push({ field: 'profileVisibility', message: 'profileVisibility must be an object.' });
    }
  }

  return errors;
}

export function validateSkills(req) {
  const errors = [];
  const body = req.body || {};
  const payload = body.skills && typeof body.skills === 'object' ? body.skills : body;

  const normalized = {
    frontend: payload.frontend,
    backend: payload.backend,
    aiMl: payload.aiMl ?? payload.aiml,
    uiUx: payload.uiUx ?? payload.uiux,
    devOps: payload.devOps ?? payload.devops,
    vibeCoding: payload.vibeCoding,
  };

  let hasAtLeastOneSkill = false;
  for (const dim of SKILL_DIMENSIONS) {
    const val = normalized[dim];
    if (val === undefined) continue;
    hasAtLeastOneSkill = true;
    if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 10) {
      errors.push({
        field: `skills.${dim}`,
        message: `${dim} skill score must be a number between 0 and 10.`,
      });
    }
  }

  if (!hasAtLeastOneSkill && body.technologies === undefined) {
    errors.push({
      field: 'skills',
      message: 'Provide at least one skill dimension score (0-10) or technologies update.',
    });
  }

  if (body.technologies !== undefined) {
    if (typeof body.technologies !== 'object' || body.technologies === null || Array.isArray(body.technologies)) {
      errors.push({ field: 'technologies', message: 'Technologies must be an object.' });
    } else {
      for (const [dim, list] of Object.entries(body.technologies)) {
        if (!SKILL_DIMENSIONS.includes(dim)) {
          errors.push({ field: `technologies.${dim}`, message: `Unsupported dimension: ${dim}.` });
        } else if (!Array.isArray(list) || list.some((t) => typeof t !== 'string')) {
          errors.push({ field: `technologies.${dim}`, message: `${dim} technologies must be an array of strings.` });
        }
      }
    }
  }

  return errors;
}

export function validateAvailability(req) {
  const errors = [];
  const { availability, showAvailability } = req.body || {};

  if (!availability || !AVAILABILITY_OPTIONS.includes(availability)) {
    errors.push({
      field: 'availability',
      message: `Availability must be one of: ${AVAILABILITY_OPTIONS.join(', ')}.`,
    });
  }

  if (showAvailability !== undefined && typeof showAvailability !== 'boolean') {
    errors.push({ field: 'showAvailability', message: 'showAvailability must be a boolean.' });
  }

  return errors;
}

export function validatePortfolioProject(isUpdate = false) {
  return (req) => {
    const errors = [];
    const { title, description, technologies, githubUrl, liveUrl, status } = req.body || {};

    if (!isUpdate && (!title || typeof title !== 'string' || !title.trim())) {
      errors.push({ field: 'title', message: 'Project title is required.' });
    } else if (
      title !== undefined &&
      (typeof title !== 'string' || !title.trim() || title.trim().length > 120)
    ) {
      errors.push({ field: 'title', message: 'Project title must be 1-120 characters.' });
    }

    if (description !== undefined && (typeof description !== 'string' || description.length > 1000)) {
      errors.push({ field: 'description', message: 'Description cannot exceed 1000 characters.' });
    }

    if (
      technologies !== undefined &&
      (!Array.isArray(technologies) || technologies.some((t) => typeof t !== 'string'))
    ) {
      errors.push({ field: 'technologies', message: 'Technologies must be an array of strings.' });
    }

    if (githubUrl !== undefined && !isValidHttpUrl(githubUrl)) {
      errors.push({ field: 'githubUrl', message: 'GitHub URL must be a valid http(s) URL.' });
    }

    if (liveUrl !== undefined && !isValidHttpUrl(liveUrl)) {
      errors.push({ field: 'liveUrl', message: 'Live demo URL must be a valid http(s) URL.' });
    }

    if (status !== undefined && !PORTFOLIO_STATUSES.includes(status)) {
      errors.push({
        field: 'status',
        message: `Project status must be one of: ${PORTFOLIO_STATUSES.join(', ')}.`,
      });
    }

    return errors;
  };
}

export function validateProjectIdParam(req) {
  const errors = [];
  if (!mongoose.isValidObjectId(req.params.projectId)) {
    errors.push({ field: 'projectId', message: 'Invalid portfolio project ID.' });
  }
  return errors;
}

export function validateUsernameParam(req) {
  const errors = [];
  if (!req.params.username || !/^[a-zA-Z0-9_-]{3,39}$/.test(req.params.username)) {
    errors.push({ field: 'username', message: 'Invalid username format.' });
  }
  return errors;
}
