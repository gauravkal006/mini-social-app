const express = require('express');
const auth = require('../middleware/auth');
const { optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getPosts,
  createPost,
  toggleLike,
  addComment,
  deletePost,
} = require('../controllers/postController');

const router = express.Router();

router.get('/', optionalAuth, getPosts);
router.post('/', auth, upload.single('image'), createPost);
router.post('/:id/like', auth, toggleLike);
router.post('/:id/comments', auth, addComment);
router.delete('/:id', auth, deletePost);

module.exports = router;
