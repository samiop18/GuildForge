import express from 'express';
import {
  disconnectGitHub,
  getGitHubProfile,
  getGitHubRepositories,
  syncGitHubProfile,
} from '../controllers/github.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { PERMISSIONS, requirePermissions } from '../middleware/authorization.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getGitHubProfile);
router.get('/repositories', getGitHubRepositories);
router.post('/sync', requirePermissions(PERMISSIONS.GITHUB_SYNC), syncGitHubProfile);
router.delete('/disconnect', requirePermissions(PERMISSIONS.GITHUB_CONNECT), disconnectGitHub);

export default router;
