const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: [true, 'Habit name is required'], trim: true },
  description: { type: String, trim: true, default: '' },
  category: {
    type: String,
    default: 'Health',
    enum: ['Health', 'Fitness', 'Learning', 'Mindfulness', 'Nutrition', 'Sleep', 'Productivity', 'Other'],
  },
  frequency: { type: String, default: 'daily', enum: ['daily', 'weekly'] },
  targetDays: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] }, // 0=Sun, 6=Sat
  color: { type: String, default: '#6366f1' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Habit', habitSchema);

