const express = require('express');
const router = express.Router();
const Sleep = require('../models/Sleep');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET /api/sleep — all records for user
router.get('/', async (req, res) => {
  try {
    const records = await Sleep.find({ userId: req.user._id }).sort({ sleepStart: -1 }).limit(30);
    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/sleep/latest
router.get('/latest', async (req, res) => {
  try {
    const record = await Sleep.findOne({ userId: req.user._id }).sort({ sleepStart: -1 });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/sleep
router.post('/', async (req, res) => {
  const { sleepStart, wakeUp, notes } = req.body;
  if (!sleepStart || !wakeUp) {
    return res.status(400).json({ success: false, message: 'Sleep start and wake up times are required' });
  }
  try {
    const start = new Date(sleepStart);
    let end = new Date(wakeUp);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date/time format' });
    }
    // Handle crossing midnight
    if (end <= start) end.setDate(end.getDate() + 1);
    const durationMinutes = Math.round((end - start) / 60000);
    if (durationMinutes <= 0 || durationMinutes > 1440) {
      return res.status(400).json({ success: false, message: 'Sleep duration must be between 1 minute and 24 hours' });
    }
    const date = start.toISOString().split('T')[0];
    const record = await Sleep.create({
      userId: req.user._id,
      sleepStart: start,
      wakeUp: end,
      durationMinutes,
      date,
      notes: notes?.trim() || '',
    });
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/sleep/:id
router.patch('/:id', async (req, res) => {
  try {
    const record = await Sleep.findOne({ _id: req.params.id, userId: req.user._id });
    if (!record) return res.status(404).json({ success: false, message: 'Sleep record not found' });
    const { sleepStart, wakeUp, notes } = req.body;
    if (sleepStart) record.sleepStart = new Date(sleepStart);
    if (wakeUp) {
      let end = new Date(wakeUp);
      if (end <= record.sleepStart) end.setDate(end.getDate() + 1);
      record.wakeUp = end;
      record.durationMinutes = Math.round((end - record.sleepStart) / 60000);
    }
    if (notes !== undefined) record.notes = notes.trim();
    await record.save();
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/sleep/:id
router.delete('/:id', async (req, res) => {
  try {
    const record = await Sleep.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!record) return res.status(404).json({ success: false, message: 'Sleep record not found' });
    res.json({ success: true, message: 'Sleep record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
