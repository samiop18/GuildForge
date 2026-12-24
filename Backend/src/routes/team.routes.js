import express from 'express';
import {
  createTeam,
  getAllTeams,
  getTeamsByMember,
  getTeamsCreatedByMe,
  joinTeamByCode,
} from '../controllers/team.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/createteam', protect, createTeam);
router.post('/join', protect, joinTeamByCode);
router.get('/leader', protect, getTeamsCreatedByMe);
router.get('/member', protect, getTeamsByMember);
router.get('/all', protect, getAllTeams);

export default router;
