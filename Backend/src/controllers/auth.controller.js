import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { AuthSession } from '../models/AuthSession.js';
import { User } from '../models/User.js';
import { env } from '../config/environment.js';
import { buildAuthorizationPayload } from '../middleware/authorization.middleware.js';
import {
  buildGitHubAuthorizeUrl,
  buildGitHubSubdocument,
  exchangeCodeForToken,
  fetchGitHubEmails,
  fetchGitHubUser,
  generatePkcePair,
} from '../services/github.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken, getClearCookieOptions, getCookieOptions } from '../utils/generateToken.js';
import { resolveOrCreateUniversity } from '../utils/universityResolver.js';
import { serializePrivateUser } from '../utils/userSerializer.js';

function sanitizeRedirectPath(rawPath, fallback = '/dashboard') {
  if (typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  return trimmed;
}

function wantsJsonResponse(req) {
  return (
    req.query?.format === 'json' ||
    (req.headers.accept && req.headers.accept.includes('application/json') && !req.headers.accept.includes('text/html'))
  );
}

function getOAuthStateCookieOptions(req = null) {
  const forwardedProto = req?.headers?.['x-forwarded-proto'];
  const secure = Boolean(
    req?.secure ||
      req?.protocol === 'https' ||
      (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'https') ||
      env.isProduction ||
      env.isHostedHttps
  );
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/',
    maxAge: 10 * 60 * 1000,
  };
}

function getClearOAuthStateCookieOptions(req = null) {
  const forwardedProto = req?.headers?.['x-forwarded-proto'];
  const secure = Boolean(
    req?.secure ||
      req?.protocol === 'https' ||
      (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'https') ||
      env.isProduction ||
      env.isHostedHttps
  );
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/',
  };
}

async function generateUniqueUsername(preferredLogin) {
  const base =
    preferredLogin
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 28) || 'builder';

  const safeBase = base.length >= 3 ? base : `${base}_dev`;
  let candidate = safeBase;
  let attempt = 0;

  while (await User.exists({ username: candidate })) {
    attempt += 1;
    const suffix = crypto.randomBytes(2).toString('hex');
    candidate = `${safeBase.slice(0, 30)}_${suffix}`;
    if (attempt > 10) break;
  }

  return candidate;
}

function resolveVerifiedGitHubEmail(ghUser, emails) {
  if (Array.isArray(emails) && emails.length > 0) {
    const primaryVerified = emails.find((e) => e.verified && e.primary && e.email);
    if (primaryVerified) return primaryVerified.email.toLowerCase();

    const anyVerified = emails.find((e) => e.verified && e.email);
    if (anyVerified) return anyVerified.email.toLowerCase();
  }

  // Only trust ghUser.email if emails endpoint was empty AND email wasn't unverified in list
  if (emails.length === 0 && ghUser.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ghUser.email)) {
    return ghUser.email.toLowerCase();
  }

  return null;
}

function redirectToFrontend(res, path, params = {}, hashParams = {}) {
  const base = env.frontendUrl || env.corsOrigins[0] || 'http://localhost:5173';
  const url = new URL(path, base);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, String(v));
    }
  }
  const hashEntries = Object.entries(hashParams).filter(
    ([, v]) => v !== undefined && v !== null && v !== ''
  );
  if (hashEntries.length > 0) {
    const hashQuery = new URLSearchParams();
    for (const [k, v] of hashEntries) {
      hashQuery.set(k, String(v));
    }
    url.hash = hashQuery.toString();
  }
  return res.redirect(url.toString());
}

async function issueAuthSession(req, res, user, authMethod = 'password') {
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + env.sessionTtlMs);
  const rawAgent = (req.get('user-agent') || '').toString().slice(0, 256);
  const ipAddress = (req.ip || '').toString().slice(0, 100);

  const authSession = await AuthSession.create({
    userId: user._id,
    tokenVersion: user.tokenVersion ?? 0,
    role: user.role || 'user',
    authMethod,
    userAgent: rawAgent,
    ipAddress,
    issuedAt,
    lastActiveAt: issuedAt,
    expiresAt,
  });

  const token = generateToken(user, authSession.sessionId);
  res.set('Cache-Control', 'no-store');
  res.cookie(env.cookieName, token, getCookieOptions(expiresAt, req));

  return {
    authorization: buildAuthorizationPayload(user, authSession),
    token,
  };
}

export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, name, username, email, password, githubId, universityId, university, gender } =
    req.body;

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUsername = username.trim().toLowerCase();
  const resolvedFullName = (fullName ?? name).trim();

  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const existingUsername = await User.findOne({ username: normalizedUsername });
  if (existingUsername) {
    throw new ApiError(409, 'This username is already taken.');
  }

  const userPayload = {
    fullName: resolvedFullName,
    name: resolvedFullName,
    username: normalizedUsername,
    email: normalizedEmail,
    password,
    role: 'user',
  };

  if (githubId && typeof githubId === 'string' && githubId.trim()) {
    userPayload.githubId = githubId.trim();
  }
  if (universityId || (university && typeof university === 'string' && university.trim())) {
    const resolvedUniversity = await resolveOrCreateUniversity({
      universityId,
      universityName: university,
    });
    if (resolvedUniversity) {
      userPayload.universityId = resolvedUniversity._id;
      userPayload.university = resolvedUniversity.name;
    }
  }
  if (gender && ['male', 'female', 'others'].includes(gender)) {
    userPayload.gender = gender;
  }

  const user = await User.create(userPayload);
  const { authorization, token } = await issueAuthSession(req, res, user, 'register');

  return sendSuccess(res, 201, 'Account registered successfully.', {
    user: serializePrivateUser(user),
    authorization,
    token,
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { identifier, email, username, password } = req.body;
  const rawIdentifier = (identifier ?? email ?? username ?? '').toString().trim().toLowerCase();

  const query = rawIdentifier.includes('@')
    ? { email: rawIdentifier }
    : { $or: [{ username: rawIdentifier }, { email: rawIdentifier }] };

  const user = await User.findOne(query).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email/username or password.');
  }

  if (user.isActive === false) {
    throw new ApiError(403, 'This account has been deactivated.');
  }

  const { authorization, token } = await issueAuthSession(req, res, user, 'password');

  return sendSuccess(res, 200, 'Signed in successfully.', {
    user: serializePrivateUser(user),
    authorization,
    token,
  });
});

export const logoutUser = asyncHandler(async (req, res) => {
  const now = new Date();
  if (req.authSession?._id) {
    await AuthSession.updateOne({ _id: req.authSession._id }, { $set: { revokedAt: now } });
  } else if (req.user?._id) {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  }

  res.set('Cache-Control', 'no-store');
  res.cookie(env.cookieName, '', {
    ...getCookieOptions(new Date(0), req),
    maxAge: 0,
    expires: new Date(0),
  });
  res.clearCookie(env.cookieName, getClearCookieOptions(req));
  res.clearCookie(env.oauthCookieName, getClearOAuthStateCookieOptions(req));

  return sendSuccess(res, 200, 'Logged out successfully.', null);
});

export const logoutAllSessions = asyncHandler(async (req, res) => {
  const now = new Date();
  await Promise.all([
    AuthSession.updateMany(
      { userId: req.user._id, revokedAt: null },
      { $set: { revokedAt: now } }
    ),
    User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } }),
  ]);

  res.set('Cache-Control', 'no-store');
  res.cookie(env.cookieName, '', {
    ...getCookieOptions(new Date(0), req),
    maxAge: 0,
    expires: new Date(0),
  });
  res.clearCookie(env.cookieName, getClearCookieOptions(req));
  res.clearCookie(env.oauthCookieName, getClearOAuthStateCookieOptions(req));

  return sendSuccess(res, 200, 'Logged out from all devices.', null);
});

export const listMySessions = asyncHandler(async (req, res) => {
  const now = new Date();
  const activeSessions = await AuthSession.find({
    userId: req.user._id,
    revokedAt: null,
    expiresAt: { $gt: now },
  })
    .sort({ lastActiveAt: -1 })
    .lean();

  const currentSessionId = req.authSession?.sessionId || null;

  return sendSuccess(res, 200, 'Active authorizations retrieved.', {
    sessions: activeSessions.map((s) => ({
      sessionId: s.sessionId,
      authMethod: s.authMethod || 'password',
      userAgent: s.userAgent || 'Browser',
      issuedAt: s.issuedAt,
      lastActiveAt: s.lastActiveAt,
      expiresAt: s.expiresAt,
      remainingMs: Math.max(0, new Date(s.expiresAt).getTime() - now.getTime()),
      isCurrent: Boolean(currentSessionId && s.sessionId === currentSessionId),
    })),
  });
});

export const revokeSessionById = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const session = await AuthSession.findOne({
    sessionId,
    userId: req.user._id,
    revokedAt: null,
  });

  if (!session) {
    throw new ApiError(404, 'Active session not found.');
  }

  session.revokedAt = new Date();
  await session.save();

  const revokedCurrent = req.authSession?.sessionId === session.sessionId;
  if (revokedCurrent) {
    res.clearCookie(env.cookieName, getClearCookieOptions());
  }

  return sendSuccess(res, 200, 'Authorization revoked.', {
    sessionId: session.sessionId,
    revokedCurrent,
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const safeUser = serializePrivateUser({
    ...req.user.toObject(),
    _hasPassword: Boolean(req.user._hasPassword),
  });

  return sendSuccess(res, 200, 'Current user retrieved.', {
    user: safeUser,
    authorization: buildAuthorizationPayload(
      req.user,
      req.authSession,
      req.authFallbackExpiresAt
    ),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (user && user.isActive !== false) {
    user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });
  }

  return sendSuccess(
    res,
    200,
    'If an account with that email exists, a password reset token has been generated. Email delivery is not configured in this environment.',
    null
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+password +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or has expired.');
  }

  user.password = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();

  res.clearCookie(env.cookieName, getClearCookieOptions());

  return sendSuccess(
    res,
    200,
    'Password updated successfully. Please sign in with your new password.',
    null
  );
});

export const initiateGitHubOAuth = asyncHandler(async (req, res) => {
  const mode = req.query?.mode === 'connect' ? 'connect' : 'login';
  if (mode === 'connect' && !req.user) {
    throw new ApiError(401, 'Please sign in before connecting a GitHub account.');
  }

  const defaultRedirect = mode === 'connect' ? '/profile' : '/dashboard';
  const redirectPath = sanitizeRedirectPath(req.query?.redirect, defaultRedirect);
  const state = crypto.randomBytes(32).toString('hex');
  const { codeVerifier, codeChallenge } = generatePkcePair();

  const stateToken = jwt.sign(
    {
      state,
      codeVerifier,
      mode,
      userId: mode === 'connect' ? req.user._id.toString() : null,
      redirectPath,
    },
    env.jwtSecret,
    { expiresIn: '10m' }
  );

  res.cookie(env.oauthCookieName, stateToken, getOAuthStateCookieOptions(req));

  const authorizeUrl = buildGitHubAuthorizeUrl({ state, codeChallenge });

  if (wantsJsonResponse(req)) {
    return sendSuccess(res, 200, 'GitHub OAuth authorization URL generated.', {
      authorizeUrl,
      state,
    });
  }

  return res.redirect(authorizeUrl);
});

export const handleGitHubCallback = asyncHandler(async (req, res) => {
  const { code, state, error: oauthError, error_description: oauthErrorDesc } = req.query || {};
  const rawStateCookie = req.cookies?.[env.oauthCookieName];
  res.clearCookie(env.oauthCookieName, getClearOAuthStateCookieOptions(req));

  const jsonMode = wantsJsonResponse(req);

  const failOAuth = (statusCode, errorCode, message, targetPath = '/login') => {
    if (jsonMode) {
      throw new ApiError(statusCode, message, [{ code: errorCode, message }]);
    }
    return redirectToFrontend(res, targetPath, { oauthError: message });
  };

  if (oauthError) {
    return failOAuth(400, 'github_oauth_denied', oauthErrorDesc || 'GitHub authorization cancelled.');
  }

  if (!rawStateCookie || !state) {
    return failOAuth(401, 'invalid_oauth_state', 'Invalid or missing OAuth state.');
  }

  let statePayload;
  try {
    statePayload = jwt.verify(rawStateCookie, env.jwtSecret);
  } catch {
    return failOAuth(401, 'expired_oauth_state', 'OAuth state expired. Please try again.');
  }

  const expectedBuf = Buffer.from(String(statePayload.state || ''));
  const actualBuf = Buffer.from(String(state || ''));
  if (
    expectedBuf.length === 0 ||
    expectedBuf.length !== actualBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, actualBuf)
  ) {
    return failOAuth(401, 'state_mismatch', 'OAuth state validation failed.');
  }

  const failurePath = statePayload.mode === 'connect' ? '/profile' : '/login';

  if (!code || typeof code !== 'string') {
    return failOAuth(400, 'missing_code', 'Missing GitHub authorization code.', failurePath);
  }

  let accessToken;
  let ghUser;
  let ghEmails;
  try {
    accessToken = await exchangeCodeForToken({
      code,
      codeVerifier: statePayload.codeVerifier,
    });
    ghUser = await fetchGitHubUser(accessToken);
    ghEmails = await fetchGitHubEmails(accessToken);
  } catch (err) {
    return failOAuth(
      err.statusCode || 502,
      'github_api_error',
      err.message || 'GitHub authentication failed.',
      failurePath
    );
  }

  const ghId = String(ghUser.id);

  // Scenario A: Connecting GitHub to an already authenticated GuildForge account
  if (statePayload.mode === 'connect') {
    if (!req.user || !statePayload.userId || req.user._id.toString() !== statePayload.userId) {
      return failOAuth(
        401,
        'auth_mismatch',
        'Please stay signed in to your GuildForge account to link GitHub.',
        '/profile'
      );
    }

    const existingOwner = await User.findOne({
      $or: [{ 'github.id': ghId }, { githubId: ghId }],
      _id: { $ne: req.user._id },
    });

    if (existingOwner) {
      return failOAuth(
        409,
        'github_already_linked',
        'This GitHub account is already linked to another GuildForge account.',
        '/profile'
      );
    }

    const targetUser = await User.findById(req.user._id).select('+password');
    targetUser.githubId = ghId;
    targetUser.github = buildGitHubSubdocument(ghUser, accessToken, targetUser.github?.connectedAt);
    if (!targetUser.avatar) targetUser.avatar = ghUser.avatar_url || '';
    if (!targetUser.bio && ghUser.bio) targetUser.bio = ghUser.bio;
    if (!targetUser.location && ghUser.location) targetUser.location = ghUser.location;
    await targetUser.save();

    if (jsonMode) {
      return sendSuccess(res, 200, 'GitHub account connected successfully.', {
        user: serializePrivateUser({
          ...targetUser.toObject(),
          _hasPassword: Boolean(targetUser.password),
        }),
      });
    }

    return redirectToFrontend(res, sanitizeRedirectPath(statePayload.redirectPath, '/profile'), {
      github: 'connected',
    });
  }

  // Scenario B: Existing developer logging in via GitHub ID
  let user = await User.findOne({
    $or: [{ 'github.id': ghId }, { githubId: ghId }],
  }).select('+password');

  if (user) {
    if (user.isActive === false) {
      return failOAuth(403, 'account_deactivated', 'This account has been deactivated.');
    }

    user.githubId = ghId;
    user.github = buildGitHubSubdocument(ghUser, accessToken, user.github?.connectedAt);
    await user.save();

    const { authorization, token } = await issueAuthSession(req, res, user, 'github');

    if (jsonMode) {
      return sendSuccess(res, 200, 'Signed in with GitHub.', {
        user: serializePrivateUser({
          ...user.toObject(),
          _hasPassword: Boolean(user.password),
        }),
        authorization,
        token,
      });
    }

    return redirectToFrontend(res, sanitizeRedirectPath(statePayload.redirectPath, '/dashboard'), {}, { gf_token: token });
  }

  // Scenario C: New account via GitHub — verify email strictly and never auto-link to existing password account
  const verifiedEmail = resolveVerifiedGitHubEmail(ghUser, ghEmails);
  if (!verifiedEmail) {
    return failOAuth(
      400,
      'verified_email_required',
      'GitHub account must have a verified email address to create a GuildForge account.'
    );
  }

  const emailOwner = await User.findOne({ email: verifiedEmail });
  if (emailOwner) {
    return failOAuth(
      409,
      'account_link_required',
      'An account with this email already exists. Sign in with your password first, then connect GitHub from your profile.'
    );
  }

  const uniqueUsername = await generateUniqueUsername(ghUser.login);
  const resolvedName = (ghUser.name || ghUser.login || 'GuildForge Builder').trim().slice(0, 80);

  user = await User.create({
    fullName: resolvedName,
    name: resolvedName,
    username: uniqueUsername,
    email: verifiedEmail,
    avatar: ghUser.avatar_url || '',
    bio: (ghUser.bio || '').slice(0, 500),
    location: (ghUser.location || '').slice(0, 100),
    githubId: ghId,
    github: buildGitHubSubdocument(ghUser, accessToken),
    isVerified: true,
    role: 'user',
  });

  const { authorization, token } = await issueAuthSession(req, res, user, 'github');

  if (jsonMode) {
    return sendSuccess(res, 201, 'Account created and signed in with GitHub.', {
      user: serializePrivateUser({
        ...user.toObject(),
        _hasPassword: false,
      }),
      authorization,
      token,
    });
  }

  return redirectToFrontend(res, sanitizeRedirectPath(statePayload.redirectPath, '/dashboard'), {}, { gf_token: token });
});
