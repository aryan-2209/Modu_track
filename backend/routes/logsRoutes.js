const express = require('express');
const router = express.Router();
const Log = require('../models/Log');

// Get all logs
router.get('/', async (req, res) => {
  try {
    const { deviceId, action, status, limit = 100, skip = 0 } = req.query;
    
    let query = {};
    if (deviceId) query.deviceId = deviceId;
    if (action) query.action = action;
    if (status) query.status = status;

    const logs = await Log.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const total = await Log.countDocuments(query);

    res.json({
      logs,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get logs for specific device
router.get('/device/:deviceId', async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    
    const logs = await Log.find({ deviceId: req.params.deviceId })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const total = await Log.countDocuments({ deviceId: req.params.deviceId });

    res.json({
      logs,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get logs statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const totalLogs = await Log.countDocuments();
    const successfulLogs = await Log.countDocuments({ status: 'success' });
    const failedLogs = await Log.countDocuments({ status: 'failed' });
    const averageExecutionTime = await Log.aggregate([
      { $match: { executionTime: { $exists: true } } },
      { $group: { _id: null, avg: { $avg: '$executionTime' } } }
    ]);

    res.json({
      totalLogs,
      successfulLogs,
      failedLogs,
      successRate: ((successfulLogs / totalLogs) * 100).toFixed(2) + '%',
      averageExecutionTime: averageExecutionTime[0]?.avg || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear old logs (older than 30 days)
router.delete('/cleanup', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await Log.deleteMany({ timestamp: { $lt: thirtyDaysAgo } });

    res.json({
      message: 'Old logs deleted',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
