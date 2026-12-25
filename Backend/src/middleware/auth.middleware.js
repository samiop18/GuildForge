import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { AuthSession } from '../models/AuthSession.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getClearCookieOptions } from '../utils/generateToken.js';

const LAST_ACTIVE_TOUCH_INTERVAL_MS = 5 * 60 * 1000;

function extractToken(req) {
  const cookieToken = req.cookies?.[env.cookieName];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  return null;
}

function clearExpiredAuthCookie(res) {
  res.clearCookie(env.cookieName, getClearCookieOptions());
}

export const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new ApiError(401, 'Authentication required. Please sign in.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    clearExpiredAuthCookie(res);
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Your 7-day login expired. Please sign in again.');
    }
    throw new ApiError(401, 'Invalid authentication token.');
  }

  const [user, hasPwDoc] = await Promise.all([
    User.findById(decoded.id),
    User.exists({ _id: decoded.id, password: { $exists: true, $nin: [null, ''] } }),
  ]);
  if (!user) {
    clearExpiredAuthCookie(res);
    throw new ApiError(401, 'Authenticated user no longer exists.');
  }

  if (user.isActive === false) {
    clearExpiredAuthCookie(res);
    throw new ApiError(403, 'Account is deactivated.');
  }

  if ((decoded.tv ?? 0) !== (user.tokenVersion ?? 0)) {
    clearExpiredAuthCookie(res);
    throw new ApiError(401, 'Authorization has been revoked. Please sign in again.');
  }

  let activeSession = null;
  if (decoded.jti) {
    activeSession = await AuthSession.findOne({
      sessionId: decoded.jti,
      userId: user._id,
    });

    if (
      !activeSession ||
      activeSession.revokedAt ||
      activeSession.expiresAt.getTime() <= Date.now()
    ) {
      clearExpiredAuthCookie(res);
      throw new ApiError(401, 'Your 7-day login expired or was revoked. Please sign in again.');
    }

    const lastTouch = activeSession.lastActiveAt ? activeSession.lastActiveAt.getTime() : 0;
    if (Date.now() - lastTouch > LAST_ACTIVE_TOUCH_INTERVAL_MS) {
      void AuthSession.updateOne(
        { _id: activeSession._id },
        { $set: { lastActiveAt: new Date() } }
      ).catch(() => {});
    }
  }

  user._hasPassword = Boolean(hasPwDoc);

  req.user = user;
  req.authSession = activeSession;
  req.authFallbackExpiresAt = decoded.exp ? new Date(decoded.exp * 1000) : null;
  next();
});

export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    req.authSession = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id);
    const validVersion = user && (decoded.tv ?? 0) === (user.tokenVersion ?? 0);
    if (!validVersion || user.isActive === false) {
      clearExpiredAuthCookie(res);
      req.user = null;
      req.authSession = null;
      return next();
    }

    let activeSession = null;
    if (decoded.jti) {
      activeSession = await AuthSession.findOne({
        sessionId: decoded.jti,
        userId: user._id,
      });
      if (
        !activeSession ||
        activeSession.revokedAt ||
        activeSession.expiresAt.getTime() <= Date.now()
      ) {
        clearExpiredAuthCookie(res);
        req.user = null;
        req.authSession = null;
        return next();
      }
    }

    req.user = user;
    req.authSession = activeSession;
    req.authFallbackExpiresAt = decoded.exp ? new Date(decoded.exp * 1000) : null;
  } catch {
    clearExpiredAuthCookie(res);
    req.user = null;
    req.authSession = null;
  }

  next();
});

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }

    return next();
  };
}
