const mongoose = require('mongoose');

const habitCompletionSchema = new mongoose.Schema({
  habitId: { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD format
  completedAt: { type: Date, default: Date.now },
}, { timestamps: false });

// Prevent duplicate completions per habit per day
habitCompletionSchema.index({ habitId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('HabitCompletion', habitCompletionSchema);

