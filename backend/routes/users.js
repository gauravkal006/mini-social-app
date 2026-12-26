const express = require('express');
const auth = require('../middleware/auth');
const { optionalAuth } = require('../middleware/auth');
const {
  listUsers,
  getUserProfile,
  updateMyProfile,
  toggleFollow,
} = require('../controllers/userController');

const router = express.Router();

router.get('/', listUsers);
router.patch('/me', auth, updateMyProfile);
router.get('/:username', optionalAuth, getUserProfile);
router.post('/:username/follow', auth, toggleFollow);

module.exports = router;
