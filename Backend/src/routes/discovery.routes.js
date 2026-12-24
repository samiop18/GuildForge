import express from 'express';
import {
  discoverDeveloperByUsername,
  discoverDevelopers,
} from '../controllers/discovery.controller.js';
import { optionalAuth } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { validateUsernameParam } from '../validators/user.validator.js';

const router = express.Router();

router.get('/developers', optionalAuth, discoverDevelopers);
router.get(
  '/developers/:username',
  optionalAuth,
  validate(validateUsernameParam),
  discoverDeveloperByUsername
);

export default router;
