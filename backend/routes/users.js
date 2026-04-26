const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get user profile
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Follow / Unfollow
router.put('/:id/follow', auth, async (req, res) => {
  try {
    if (req.params.id === req.user.id)
      return res.status(400).json({ message: "You can't follow yourself" });

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user.id);

    const isFollowing = currentUser.following.includes(req.params.id);

    if (isFollowing) {
      // Unfollow
      await User.findByIdAndUpdate(req.user.id, { $pull: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user.id } });
      res.json({ message: 'Unfollowed', following: false });
    } else {
      // Follow
      await User.findByIdAndUpdate(req.user.id, { $push: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $push: { followers: req.user.id } });
      res.json({ message: 'Followed', following: true });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Search users
router.get('/search/:query', auth, async (req, res) => {
  try {
    const users = await User.find({
      username: { $regex: req.params.query, $options: 'i' }
    }).select('-password').limit(10);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});
// Update profile
router.put('/update', auth, upload.single('avatar'), async (req, res) => {
  try {
    const { username, bio } = req.body;
    const update = { username, bio };
    if (req.file) {
      update.avatar = `http://localhost:5002/uploads/${req.file.filename}`;
    }
    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get posts by user
router.get('/:id/posts', auth, async (req, res) => {
  try {
    const Post = require('../models/Post');
    const posts = await Post.find({ user: req.params.id })
      .populate('user', 'username avatar')
      .populate('comments.user', 'username')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;