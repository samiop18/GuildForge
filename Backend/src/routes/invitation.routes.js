import express from 'express';
import { acceptInvitation, rejectInvitation } from '../controllers/membership.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { validateInvitationIdParam } from '../validators/squad.validator.js';

const router = express.Router();

router.use(protect);

router.patch('/:id/accept', validate(validateInvitationIdParam), acceptInvitation);
router.patch('/:id/reject', validate(validateInvitationIdParam), rejectInvitation);

export default router;
