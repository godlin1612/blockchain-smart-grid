const express = require('express');
const IoTData = require('../models/IoTData');
const router = express.Router();

router.post('/log', async (req, res) => {
  try {
    console.log(`[Backend] IoT Data Received for ${req.body.userId}: P=${req.body.power}W`);
    const { userId, voltage, current, power, energy } = req.body;
    const data = new IoTData({ userId, voltage, current, power, energy });
    await data.save();

    const io = req.app.get('io');

    // Emit per-user event
    io.emit(`iotData-${userId}`, data);

    // Emit global event — this is what the frontend SocketContext listens for
    io.emit('iotDataUpdate', {
      ...data.toObject(),
      timestamp: data.timestamp || Date.now(),
    });

    // Emit grid-wide aggregate stats for admin dashboard
    const recentData = await IoTData.find().sort({ timestamp: -1 }).limit(50);
    const totalLoad = recentData.reduce((acc, d) => acc + (d.power || 0), 0) / recentData.length;
    io.emit('gridStatsUpdate', {
      totalLoad: Math.abs(totalLoad) || 0,
      activeUsers: new Set(recentData.map(d => d.userId?.toString())).size,
    });

    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/history/:userId', async (req, res) => {
  try {
    const data = await IoTData.find({ userId: req.params.userId }).sort({ timestamp: -1 }).limit(100);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/dashboard/admin', async (req, res) => {
  try {
    // Basic aggregation for admin: latest usage from all consumers
    const data = await IoTData.find().sort({ timestamp: -1 }).limit(500);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
