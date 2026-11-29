const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const Food = require('../models/Food');
const Sleep = require('../models/Sleep');
const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const { protect } = require('../middleware/auth');

router.use(protect);

// Helper: get date string YYYY-MM-DD offset days from today
const getDateStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

// GET /api/analytics/dashboard — today's summary
router.get('/dashboard', async (req, res) => {
  try {
    const today = getDateStr(0);
    const start = new Date(today); start.setHours(0, 0, 0, 0);
    const end = new Date(today); end.setHours(23, 59, 59, 999);
    const userId = req.user._id;

    const [tasks, food, sleep, habits, completions] = await Promise.all([
      Task.find({ userId, createdAt: { $gte: start, $lte: end } }),
      Food.find({ userId, date: today }),
      Sleep.findOne({ userId }).sort({ sleepStart: -1 }),
      Habit.find({ userId, isActive: true }),
      HabitCompletion.find({ userId, date: today }),
    ]);

    const totalCal = food.reduce((s, f) => s + (f.calories || 0), 0);
    const completedTasks = tasks.filter(t => t.completed).length;
    const habitCompletedIds = new Set(completions.map(c => c.habitId.toString()));
    const habitsDoneToday = habits.filter(h => habitCompletedIds.has(h._id.toString())).length;

    res.json({
      success: true,
      data: {
        tasks: { total: tasks.length, completed: completedTasks, pending: tasks.length - completedTasks },
        food: { totalCalories: totalCal, entries: food.length },
        sleep: sleep ? { duration: sleep.durationMinutes, sleepStart: sleep.sleepStart, wakeUp: sleep.wakeUp } : null,
        habits: { total: habits.length, completedToday: habitsDoneToday },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/weekly — last 7 days data
router.get('/weekly', async (req, res) => {
  try {
    const userId = req.user._id;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = getDateStr(-i);
      const start = new Date(dateStr); start.setHours(0, 0, 0, 0);
      const end = new Date(dateStr); end.setHours(23, 59, 59, 999);

      const [tasks, food, sleep, habitCompletions] = await Promise.all([
        Task.find({ userId, createdAt: { $gte: start, $lte: end } }),
        Food.find({ userId, date: dateStr }),
        Sleep.findOne({ userId, date: dateStr }),
        HabitCompletion.find({ userId, date: dateStr }),
      ]);

      days.push({
        date: dateStr,
        label: new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' }),
        tasksTotal: tasks.length,
        tasksCompleted: tasks.filter(t => t.completed).length,
        calories: food.reduce((s, f) => s + (f.calories || 0), 0),
        sleepMinutes: sleep ? sleep.durationMinutes : 0,
        habitsCompleted: habitCompletions.length,
      });
    }
    res.json({ success: true, data: days });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/monthly — last 30 days summary
router.get('/monthly', async (req, res) => {
  try {
    const userId = req.user._id;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const [tasks, food, sleep] = await Promise.all([
      Task.find({ userId, createdAt: { $gte: thirtyDaysAgo } }),
      Food.find({ userId, createdAt: { $gte: thirtyDaysAgo } }),
      Sleep.find({ userId, createdAt: { $gte: thirtyDaysAgo } }),
    ]);

    const totalCal = food.reduce((s, f) => s + (f.calories || 0), 0);
    const avgCal = food.length ? Math.round(totalCal / 30) : 0;
    const avgSleep = sleep.length ? Math.round(sleep.reduce((s, r) => s + r.durationMinutes, 0) / sleep.length) : 0;
    const completedTasks = tasks.filter(t => t.completed).length;

    res.json({
      success: true,
      data: {
        tasks: { total: tasks.length, completed: completedTasks, rate: tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0 },
        food: { totalEntries: food.length, totalCalories: totalCal, avgDailyCalories: avgCal },
        sleep: { totalRecords: sleep.length, avgDurationMinutes: avgSleep },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

