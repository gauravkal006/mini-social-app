const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');

// Public paginated feed (respects private profiles and optional filters)
const getPosts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 50);
    const skip = (page - 1) * limit;
    const viewerUsername = req.user ? req.user.username : null;

    // Determine private accounts hidden from this viewer
    const hiddenUsers = await User.find({
      isPrivate: true,
      ...(viewerUsername
        ? { username: { $ne: viewerUsername }, followers: { $ne: viewerUsername } }
        : {}),
    }).select('username');
    const hiddenUsernames = hiddenUsers.map((u) => u.username);

    const filter = {};
    const requestedUsername =
      typeof req.query.username === 'string' ? req.query.username.trim() : '';

    if (requestedUsername) {
      if (hiddenUsernames.includes(requestedUsername)) {
        return res.status(200).json({
          posts: [],
          page,
          limit,
          total: 0,
          hasMore: false,
        });
      }
      filter.username = requestedUsername;
    } else if (req.query.followingOnly === 'true' && req.user) {
      const visibleFollowing = (req.user.following || []).filter(
        (name) => !hiddenUsernames.includes(name)
      );
      filter.username = { $in: visibleFollowing };
    } else if (hiddenUsernames.length > 0) {
      filter.username = { $nin: hiddenUsernames };
    }

    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Post.countDocuments(filter),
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

// Create a post with text, uploaded image, or both
const createPost = async (req, res) => {
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    const imageUrl = req.file
      ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
      : '';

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

    const username = req.user.username;
    let post = await Post.findOneAndUpdate(
      { _id: id, likes: username },
      { $pull: { likes: username } },
      { returnDocument: 'after' }
    );
    if (!post) {
      post = await Post.findByIdAndUpdate(
        id,
        { $addToSet: { likes: username } },
        { returnDocument: 'after' }
      );
    }
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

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

// Delete own post
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    if (!post.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own posts' });
    }

    await post.deleteOne();
    return res.status(200).json({ message: 'Post deleted', id });
  } catch (error) {
    return res.status(500).json({ message: 'Could not delete post' });
  }
};

module.exports = {
  getPosts,
  createPost,
  toggleLike,
  addComment,
  deletePost,
};
