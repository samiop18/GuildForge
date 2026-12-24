import { rateLimit } from 'express-rate-limit';
import { env } from '../config/environment.js';

function createLimitResponse(message) {
  return {
    success: false,
    message,
    errors: [],
  };
}

export const apiLimiter = rateLimit({
  windowMs: env.apiRateLimitWindowMs,
  max: env.apiRateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: createLimitResponse('Too many requests. Please try again later.'),
});

export const authLimiter = rateLimit({
  windowMs: env.authRateLimitWindowMs,
  max: env.authRateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: createLimitResponse('Too many authentication attempts. Please try again later.'),
});
