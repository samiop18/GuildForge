const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,39}$/;
const GENDER_OPTIONS = ['male', 'female', 'others'];

function isStrongPassword(password) {
  if (typeof password !== 'string' || password.length < 8) return false;
  return /[a-zA-Z]/.test(password) && /\d/.test(password);
}

export function validateRegister(req) {
  const errors = [];
  const { fullName, name, username, email, password, confirmPassword } = req.body || {};
  const resolvedName = (fullName ?? name ?? '').trim();

  if (!resolvedName) {
    errors.push({ field: 'fullName', message: 'Full name is required.' });
  } else if (resolvedName.length < 2 || resolvedName.length > 80) {
    errors.push({ field: 'fullName', message: 'Full name must be between 2 and 80 characters.' });
  }

  if (!username || typeof username !== 'string' || !username.trim()) {
    errors.push({ field: 'username', message: 'Username is required.' });
  } else if (!USERNAME_REGEX.test(username.trim())) {
    errors.push({
      field: 'username',
      message: 'Username must be 3-39 characters using letters, numbers, underscores, or hyphens.',
    });
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.push({ field: 'email', message: 'Email address is required.' });
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required.' });
  } else if (!isStrongPassword(password)) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters and include both a letter and a number.',
    });
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' });
  }

  const { gender, university } = req.body || {};
  if (gender !== undefined && !GENDER_OPTIONS.includes(gender)) {
    errors.push({
      field: 'gender',
      message: `Gender must be one of: ${GENDER_OPTIONS.join(', ')}.`,
    });
  }
  if (university !== undefined && (typeof university !== 'string' || university.length > 160)) {
    errors.push({ field: 'university', message: 'University name cannot exceed 160 characters.' });
  }

  return errors;
}

export function validateLogin(req) {
  const errors = [];
  const { identifier, email, username, password } = req.body || {};
  const resolvedIdentifier = (identifier ?? email ?? username ?? '').toString().trim();

  if (!resolvedIdentifier) {
    errors.push({ field: 'identifier', message: 'Email or username is required.' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required.' });
  }

  return errors;
}

export function validateForgotPassword(req) {
  const errors = [];
  const { email } = req.body || {};

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  return errors;
}

export function validateResetPassword(req) {
  const errors = [];
  const { token, password, confirmPassword } = req.body || {};

  if (!token || typeof token !== 'string' || !token.trim()) {
    errors.push({ field: 'token', message: 'Reset token is required.' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'New password is required.' });
  } else if (!isStrongPassword(password)) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters and include both a letter and a number.',
    });
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' });
  }

  const { gender, university } = req.body || {};
  if (gender !== undefined && !GENDER_OPTIONS.includes(gender)) {
    errors.push({
      field: 'gender',
      message: `Gender must be one of: ${GENDER_OPTIONS.join(', ')}.`,
    });
  }
  if (university !== undefined && (typeof university !== 'string' || university.length > 160)) {
    errors.push({ field: 'university', message: 'University name cannot exceed 160 characters.' });
  }

  return errors;
}
