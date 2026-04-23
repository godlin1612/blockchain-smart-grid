const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

router.post('/signup', async (req, res) => {
  try {
    const { username, password, role, walletAddress } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword, role, walletAddress });
    await user.save();

    res.status(201).json({ message: 'User created', userId: user._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user._id, role: user.role, walletAddress: user.walletAddress }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, username, role: user.role, walletAddress: user.walletAddress } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/profile', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, JWT_SECRET);

    const { username, walletAddress } = req.body;

    // Check if new username is taken by someone else
    if (username) {
      const existing = await User.findOne({ username, _id: { $ne: decoded.id } });
      if (existing) return res.status(400).json({ error: 'Username already taken' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      decoded.id,
      { ...(username && { username }), ...(walletAddress !== undefined && { walletAddress }) },
      { new: true }
    ).select('-password');

    // Issue a fresh token with updated data
    const newToken = jwt.sign(
      { id: updatedUser._id, role: updatedUser.role, walletAddress: updatedUser.walletAddress },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({ token: newToken, user: { id: updatedUser._id, username: updatedUser.username, role: updatedUser.role, walletAddress: updatedUser.walletAddress } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/profile', async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, JWT_SECRET);

    // Prevent admin from deleting their own account accidentally
    if (decoded.role === 'Admin') {
      return res.status(403).json({ error: 'Admin accounts cannot be deleted via this endpoint.' });
    }

    await User.findByIdAndDelete(decoded.id);
    res.json({ message: 'Account deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
