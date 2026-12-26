const User = require('../models/User');
const Post = require('../models/Post');

const serializeProfile = (user, viewerUsername = null) => {
  const followers = user.followers || [];
  const following = user.following || [];
  const isOwnProfile = viewerUsername === user.username;
  const isFollowing = Boolean(viewerUsername && followers.includes(viewerUsername));
  const canViewPosts = !user.isPrivate || isOwnProfile || isFollowing;

  return {
    id: user._id,
    username: user.username,
    bio: user.bio || '',
    isPrivate: Boolean(user.isPrivate),
    followers,
    following,
    isFollowing,
    isOwnProfile,
    canViewPosts,
  };
};

// List users for the discovery strip
const listUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('username bio isPrivate followers following')
      .sort({ createdAt: -1 })
      .limit(20);

    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: 'Could not load users' });
  }
};

// Get a user's public/private profile
const getUserProfile = async (req, res) => {
  try {
    const target = await User.findOne({ username: req.params.username }).select(
      'username bio isPrivate followers following'
    );
    if (!target) {
      return res.status(404).json({ message: 'User not found' });
    }

    const viewerUsername = req.user ? req.user.username : null;
    const profile = serializeProfile(target, viewerUsername);
    const postsCount = profile.canViewPosts
      ? await Post.countDocuments({ username: target.username })
      : 0;

    return res.status(200).json({ user: { ...profile, postsCount } });
  } catch (error) {
    return res.status(500).json({ message: 'Could not load profile' });
  }
};

// Update current user's bio and privacy setting
const updateMyProfile = async (req, res) => {
  try {
    const updates = {};
    if (typeof req.body.bio === 'string') {
      updates.bio = req.body.bio.trim().slice(0, 160);
    }
    if (typeof req.body.isPrivate === 'boolean') {
      updates.isPrivate = req.body.isPrivate;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { returnDocument: 'after' }
    ).select('-passwordHash');

    return res.status(200).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        bio: user.bio || '',
        isPrivate: Boolean(user.isPrivate),
        followers: user.followers || [],
        following: user.following || [],
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not update profile' });
  }
};

// Toggle follow/unfollow atomically
const toggleFollow = async (req, res) => {
  try {
    const targetUsername = req.params.username;
    const currentUsername = req.user.username;

    if (targetUsername === currentUsername) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findOne({ username: targetUsername });
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const alreadyFollowing = (req.user.following || []).includes(targetUsername);
    if (alreadyFollowing) {
      await Promise.all([
        User.updateOne(
          { _id: req.user._id },
          { $pull: { following: targetUsername } }
        ),
        User.updateOne(
          { _id: targetUser._id },
          { $pull: { followers: currentUsername } }
        ),
      ]);
    } else {
      await Promise.all([
        User.updateOne(
          { _id: req.user._id },
          { $addToSet: { following: targetUsername } }
        ),
        User.updateOne(
          { _id: targetUser._id },
          { $addToSet: { followers: currentUsername } }
        ),
      ]);
    }

    const [updatedMe, updatedTarget] = await Promise.all([
      User.findById(req.user._id).select('-passwordHash'),
      User.findById(targetUser._id).select('username bio isPrivate followers following'),
    ]);

    return res.status(200).json({
      following: updatedMe.following || [],
      profile: serializeProfile(updatedTarget, currentUsername),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Could not update follow status' });
  }
};

module.exports = {
  listUsers,
  getUserProfile,
  updateMyProfile,
  toggleFollow,
};
