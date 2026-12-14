const express = require('express');
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const router = express.Router();

router.post('/register',authController.registerUser);
router.post('/login',authController.loginUser);
router.post('/logout',authController.logoutUser);
router.put('/complete-profile',protect,authController.updateSkillMatrix);
router.get('/filter',protect,authController.getUsersByRole);
router.get('/all-users',protect,authController.getAllUsers);

module.exports = router;