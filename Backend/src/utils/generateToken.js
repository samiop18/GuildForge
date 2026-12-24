import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';

export function generateToken(user, sessionId = null) {
  const payload = {
    id: user._id.toString(),
    role: user.role || 'user',
    tv: user.tokenVersion ?? 0,
  };
  if (sessionId) {
    payload.jti = sessionId;
  }

  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function isSecureContext(req = null) {
  const forwardedProto = req?.headers?.['x-forwarded-proto'];
  return Boolean(
    req?.secure ||
      req?.protocol === 'https' ||
      (typeof forwardedProto === 'string' && forwardedProto.split(',')[0].trim() === 'https') ||
      env.isProduction ||
      env.isHostedHttps
  );
}

export function getCookieOptions(expiresAt = null, req = null) {
  const resolvedExpires =
    expiresAt instanceof Date
      ? expiresAt
      : new Date(Date.now() + env.sessionTtlMs);
  const maxAge = Math.max(0, resolvedExpires.getTime() - Date.now());
  const secure = isSecureContext(req);
  const sameSite = secure && env.cookieSameSite === 'none' ? 'none' : 'lax';

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
    maxAge,
    expires: resolvedExpires,
  };
}

export function getClearCookieOptions(req = null) {
  const secure = isSecureContext(req);
  const sameSite = secure && env.cookieSameSite === 'none' ? 'none' : 'lax';

  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/',
  };
}
