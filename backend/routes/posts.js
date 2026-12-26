const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getPosts,
  createPost,
  toggleLike,
  addComment,
} = require('../controllers/postController');

const router = express.Router();

router.get('/', getPosts);
router.post('/', auth, upload.single('image'), createPost);
router.post('/:id/like', auth, toggleLike);
router.post('/:id/comments', auth, addComment);

module.exports = router;
