const express = require('express');
const router = express.Router();
const Food = require('../models/Food');
const { protect } = require('../middleware/auth');

router.use(protect);

const todayStr = () => new Date().toISOString().split('T')[0];

// GET /api/food
router.get('/', async (req, res) => {
  try {
    const date = req.query.date || todayStr();
    const entries = await Food.find({ userId: req.user._id, date }).sort({ loggedAt: -1 });
    res.json({ success: true, data: entries });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/food
router.post('/', async (req, res) => {
  const { name, mealType, calories, servingSize, date } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Food name is required' });
  }
  if (calories !== undefined && calories !== null && calories !== '' && (isNaN(calories) || Number(calories) < 0)) {
    return res.status(400).json({ success: false, message: 'Calories must be a positive number' });
  }
  try {
    const entry = await Food.create({
      userId: req.user._id,
      name: name.trim(),
      mealType: mealType || 'Snack',
      calories: (calories !== '' && calories != null) ? Number(calories) : null,
      servingSize: servingSize?.trim() || '',
      date: date || todayStr(),
    });
    res.status(201).json({ success: true, data: entry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/food/:id
router.patch('/:id', async (req, res) => {
  try {
    const entry = await Food.findOne({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ success: false, message: 'Food entry not found' });
    const { name, mealType, calories, servingSize } = req.body;
    if (name !== undefined) entry.name = name.trim();
    if (mealType !== undefined) entry.mealType = mealType;
    if (calories !== undefined) entry.calories = calories !== '' && calories != null ? Number(calories) : null;
    if (servingSize !== undefined) entry.servingSize = servingSize.trim();
    await entry.save();
    res.json({ success: true, data: entry });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/food/:id
router.delete('/:id', async (req, res) => {
  try {
    const entry = await Food.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!entry) return res.status(404).json({ success: false, message: 'Entry not found' });
    res.json({ success: true, message: 'Entry deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
