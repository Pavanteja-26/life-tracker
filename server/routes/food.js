const express = require('express');
const router = express.Router();
const Food = require('../models/Food');

const todayRange = () => {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const end = new Date(); end.setHours(23, 59, 59, 999);
  return { start, end };
};

// GET today's food entries
router.get('/', async (req, res) => {
  try {
    const { start, end } = todayRange();
    const entries = await Food.find({ createdAt: { $gte: start, $lte: end } }).sort({ createdAt: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create food entry
router.post('/', async (req, res) => {
  const { name, mealType, calories } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ message: 'Food name is required' });
  try {
    const entry = await Food.create({
      name: name.trim(),
      mealType,
      calories: calories ? Number(calories) : null,
    });
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE food entry
router.delete('/:id', async (req, res) => {
  try {
    const entry = await Food.findByIdAndDelete(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found' });
    res.json({ message: 'Entry deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
