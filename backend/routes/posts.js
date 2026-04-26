const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Create post
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { caption } = req.body;
    const image = req.file ? `http://localhost:5002/uploads/${req.file.filename}` : '';
    const post = new Post({ user: req.user.id, caption, image });
    await post.save();
    await post.populate('user', 'username avatar');
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get feed (posts from following)
router.get('/feed', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    const following = [...currentUser.following, req.user.id];
    const posts = await Post.find({ user: { $in: following } })
      .populate('user', 'username avatar')
      .populate('comments.user', 'username')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all posts (explore)
router.get('/explore', auth, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'username avatar')
      .populate('comments.user', 'username')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Like / Unlike
router.put('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const isLiked = post.likes.includes(req.user.id);
    if (isLiked) {
      await Post.findByIdAndUpdate(req.params.id, { $pull: { likes: req.user.id } });
      res.json({ message: 'Unliked', liked: false });
    } else {
      await Post.findByIdAndUpdate(req.params.id, { $push: { likes: req.user.id } });
      res.json({ message: 'Liked', liked: true });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { user: req.user.id, text: req.body.text } } },
      { new: true }
    ).populate('comments.user', 'username');
    res.json(post.comments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete post
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;