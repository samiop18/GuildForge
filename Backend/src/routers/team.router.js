const express = require('express');

const router = express.Router();

const teamController = require('../controllers/team.controller');

const { protect } = require('../middleware/auth.middleware');

router.post('/createteam',protect,teamController.createTeam);
router.post('/join',protect,teamController.joinTeamByCode);
router.get('/leader',protect,teamController.getTeamsCreatedByMe);
router.get('/member', protect , teamController.getTeamsByMember);
router.get('/all', teamController.getAllTeams);

module.exports = router;

