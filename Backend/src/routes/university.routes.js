import express from 'express';
import {
  createOrResolveUniversity,
  listUniversities,
} from '../controllers/university.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { PERMISSIONS, requirePermissions } from '../middleware/authorization.middleware.js';

const router = express.Router();

router.get('/', listUniversities);
router.post('/', protect, requirePermissions(PERMISSIONS.UNIVERSITY_CREATE), createOrResolveUniversity);

export default router;
