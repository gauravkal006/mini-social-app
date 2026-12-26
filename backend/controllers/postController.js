const mongoose = require('mongoose');
const Post = require('../models/Post');

// Public paginated feed (newest first)
const getPosts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      Post.countDocuments(),
    ]);

    return res.status(200).json({
      posts,
      page,
      limit,
      total,
      hasMore: skip + posts.length < total,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not load posts' });
  }
};

// Create a post with text, image, or both
const createPost = async (req, res) => {
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    let imageUrl = typeof req.body.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

    if (req.file) {
      imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    }

    if (!text && !imageUrl) {
      return res.status(400).json({
        message: 'Post must include text, an image, or both',
      });
    }

    const post = await Post.create({
      author: req.user._id,
      username: req.user.username,
      text,
      imageUrl,
    });

    return res.status(201).json({ post });
  } catch (error) {
    return res.status(500).json({ message: 'Could not create post' });
  }
};

// Toggle like for the authenticated user
const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const username = req.user.username;
    const alreadyLiked = post.likes.includes(username);

    if (alreadyLiked) {
      post.likes = post.likes.filter((name) => name !== username);
    } else {
      post.likes.push(username);
    }

    await post.save();
    return res.status(200).json({ post });
  } catch (error) {
    return res.status(500).json({ message: 'Could not update like' });
  }
};

// Add a comment for the authenticated user
const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.comments.push({
      username: req.user.username,
      text,
      createdAt: new Date(),
    });

    await post.save();
    return res.status(201).json({ post });
  } catch (error) {
    return res.status(500).json({ message: 'Could not add comment' });
  }
};

module.exports = {
  getPosts,
  createPost,
  toggleLike,
  addComment,
};
