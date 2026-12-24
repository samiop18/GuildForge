import express from 'express';
import {
  forgotPassword,
  getCurrentUser,
  handleGitHubCallback,
  initiateGitHubOAuth,
  listMySessions,
  loginUser,
  logoutAllSessions,
  logoutUser,
  registerUser,
  resetPassword,
  revokeSessionById,
} from '../controllers/auth.controller.js';
import { optionalAuth, protect } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimit.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
} from '../validators/auth.validator.js';

const router = express.Router();

router.post('/register', authLimiter, validate(validateRegister), registerUser);
router.post('/login', authLimiter, validate(validateLogin), loginUser);
router.post('/logout', optionalAuth, logoutUser);
router.post('/logout-all', protect, logoutAllSessions);
router.get('/me', protect, getCurrentUser);
router.get('/sessions', protect, listMySessions);
router.delete('/sessions/:sessionId', protect, revokeSessionById);
router.post('/forgot-password', authLimiter, validate(validateForgotPassword), forgotPassword);
router.post('/reset-password', authLimiter, validate(validateResetPassword), resetPassword);

// GitHub OAuth Web Application Flow (PKCE + Signed CSRF State)
router.get('/github', optionalAuth, initiateGitHubOAuth);
router.get('/github/callback', optionalAuth, handleGitHubCallback);

export default router;
