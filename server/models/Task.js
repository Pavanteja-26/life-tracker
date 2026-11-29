const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: [true, 'Title is required'], trim: true },
  description: { type: String, trim: true, default: '' },
  category: {
    type: String,
    default: 'Personal',
    enum: ['Study', 'Work', 'Health', 'Personal'],
  },
  priority: { type: String, default: 'Medium', enum: ['Low', 'Medium', 'High'] },
  dueDate: { type: Date, default: null },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
  recurring: { type: String, default: 'none', enum: ['none', 'daily', 'weekly'] },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
