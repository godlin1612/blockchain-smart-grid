const express = require('express');
const { adminAuth } = require('../middleware/auth');
const User = require('../models/User');
const IoTData = require('../models/IoTData');

const router = express.Router();

// Get total system stats (admin only)
router.get('/system-stats', adminAuth, async (req, res) => {
  try {
    const usersCount = await User.countDocuments({ role: { $ne: 'Admin' } });
    const activeUsers = await User.find({ role: { $ne: 'Admin' } }).select('-password');
    
    // Calculate total load from latest IoT data of each user (placeholder logic)
    // In a real system, you'd aggregate based on active sessions/readings
    const latestData = await IoTData.find().sort({ timestamp: -1 }).limit(10);
    const totalLoad = latestData.reduce((acc, curr) => acc + curr.power, 0);

    res.json({
      activeUsers: activeUsers,
      totalLoad: totalLoad,
      totalRegistered: usersCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin login route (can be combined with main login, but frontend expects this)
router.post('/login', async (req, res) => {
  // We can just redirect to the main auth logic or duplicate it for roles
  // For simplicity, let's just use the main login logic in auth.js
  // But since frontend calls this, we should have it.
  const authHandler = require('./auth');
  // We can't really "redirect" internal middleware easily without duplication or shared controller
  // Let's just point the frontend to /api/auth/login and handle roles there instead?
  // Actually, the user's login.js uses conditional endpoints.
  // I'll implement a basic one here too.
});

module.exports = router;
