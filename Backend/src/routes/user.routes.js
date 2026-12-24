import express from 'express';
import {
  addPortfolioProject,
  deletePortfolioProject,
  getAdminOverview,
  getMyProfile,
  getPublicProfileByUsername,
  updateMyAvailability,
  updateMyProfile,
  updateMySkills,
  updatePortfolioProject,
} from '../controllers/user.controller.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.middleware.js';
import { PERMISSIONS, requirePermissions } from '../middleware/authorization.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  validateAvailability,
  validatePortfolioProject,
  validateProjectIdParam,
  validateSkills,
  validateUpdateProfile,
  validateUsernameParam,
} from '../validators/user.validator.js';

const router = express.Router();

// Authenticated current user routes
router.get('/me', protect, requirePermissions(PERMISSIONS.PROFILE_READ_PRIVATE), getMyProfile);
router.put('/me', protect, requirePermissions(PERMISSIONS.PROFILE_WRITE_OWN), validate(validateUpdateProfile), updateMyProfile);
router.patch('/me/skills', protect, requirePermissions(PERMISSIONS.SKILLS_WRITE_OWN), validate(validateSkills), updateMySkills);
router.patch('/me/availability', protect, requirePermissions(PERMISSIONS.PROFILE_WRITE_OWN), validate(validateAvailability), updateMyAvailability);

router.post(
  '/me/portfolio',
  protect,
  requirePermissions(PERMISSIONS.PORTFOLIO_WRITE_OWN),
  validate(validatePortfolioProject(false)),
  addPortfolioProject
);
router.put(
  '/me/portfolio/:projectId',
  protect,
  requirePermissions(PERMISSIONS.PORTFOLIO_WRITE_OWN),
  validate(validateProjectIdParam),
  validate(validatePortfolioProject(true)),
  updatePortfolioProject
);
router.delete(
  '/me/portfolio/:projectId',
  protect,
  requirePermissions(PERMISSIONS.PORTFOLIO_WRITE_OWN),
  validate(validateProjectIdParam),
  deletePortfolioProject
);

// Role-restricted admin route
router.get(
  '/admin/overview',
  protect,
  authorize('admin'),
  requirePermissions(PERMISSIONS.ADMIN_OVERVIEW),
  getAdminOverview
);

// Public profile route (respects profileVisibility; owner/admin can view private profile)
router.get('/:username', optionalAuth, validate(validateUsernameParam), getPublicProfileByUsername);

export default router;
