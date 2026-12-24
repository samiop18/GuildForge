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

export function getCookieOptions(expiresAt = null) {
  const resolvedExpires =
    expiresAt instanceof Date
      ? expiresAt
      : new Date(Date.now() + env.sessionTtlMs);
  const maxAge = Math.max(0, resolvedExpires.getTime() - Date.now());

  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge,
    expires: resolvedExpires,
  };
}

export function getClearCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.cookieSameSite,
    path: '/',
  };
}
