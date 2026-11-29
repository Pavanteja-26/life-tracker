const express = require('express');
const router = express.Router();
const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const { protect } = require('../middleware/auth');

router.use(protect);

const todayStr = () => new Date().toISOString().split('T')[0];

// GET /api/habits
router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.user._id, isActive: true }).sort({ createdAt: -1 });
    const today = todayStr();
    // Fetch today's completions
    const completions = await HabitCompletion.find({ userId: req.user._id, date: today });
    const completedIds = new Set(completions.map(c => c.habitId.toString()));

    const enriched = habits.map(h => ({
      ...h.toObject(),
      completedToday: completedIds.has(h._id.toString()),
    }));

    res.json({ success: true, data: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/habits
router.post('/', async (req, res) => {
  const { name, description, category, frequency, targetDays, color } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Habit name is required' });
  }
  try {
    const habit = await Habit.create({
      userId: req.user._id,
      name: name.trim(),
      description: description?.trim() || '',
      category: category || 'Health',
      frequency: frequency || 'daily',
      targetDays: targetDays || [0, 1, 2, 3, 4, 5, 6],
      color: color || '#6366f1',
    });
    res.status(201).json({ success: true, data: { ...habit.toObject(), completedToday: false } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/habits/:id
router.patch('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });
    const { name, description, category, frequency, targetDays, color, isActive } = req.body;
    if (name !== undefined) habit.name = name.trim();
    if (description !== undefined) habit.description = description.trim();
    if (category !== undefined) habit.category = category;
    if (frequency !== undefined) habit.frequency = frequency;
    if (targetDays !== undefined) habit.targetDays = targetDays;
    if (color !== undefined) habit.color = color;
    if (isActive !== undefined) habit.isActive = isActive;
    await habit.save();
    res.json({ success: true, data: habit });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/habits/:id
router.delete('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });
    await HabitCompletion.deleteMany({ habitId: req.params.id });
    res.json({ success: true, message: 'Habit deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/habits/:id/complete — toggle completion for today
router.post('/:id/complete', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });

    const today = todayStr();
    const existing = await HabitCompletion.findOne({ habitId: req.params.id, date: today });

    if (existing) {
      // Uncomplete
      await existing.deleteOne();
      return res.json({ success: true, completed: false, message: 'Habit marked as incomplete' });
    } else {
      // Complete
      await HabitCompletion.create({ habitId: req.params.id, userId: req.user._id, date: today });
      return res.json({ success: true, completed: true, message: 'Habit marked as complete!' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/habits/:id/history
router.get('/:id/history', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });
    const completions = await HabitCompletion.find({ habitId: req.params.id }).sort({ date: -1 }).limit(60);
    res.json({ success: true, data: completions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

