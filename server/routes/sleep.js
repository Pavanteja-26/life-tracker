const express = require('express');
const router = express.Router();
const Sleep = require('../models/Sleep');

// GET latest sleep record
router.get('/latest', async (req, res) => {
  try {
    const record = await Sleep.findOne().sort({ createdAt: -1 });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create sleep record
router.post('/', async (req, res) => {
  const { sleepStart, wakeUp } = req.body;
  if (!sleepStart || !wakeUp) return res.status(400).json({ message: 'Sleep start and wake up times are required' });
  try {
    const start = new Date(sleepStart);
    let end = new Date(wakeUp);
    // Handle crossing midnight
    if (end <= start) end.setDate(end.getDate() + 1);
    const durationMinutes = Math.round((end - start) / 60000);
    const record = await Sleep.create({ sleepStart: start, wakeUp: end, durationMinutes });
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
