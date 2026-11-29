const mongoose = require('mongoose');

const sleepSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sleepStart: { type: Date, required: [true, 'Sleep start time is required'] },
  wakeUp: { type: Date, required: [true, 'Wake up time is required'] },
  durationMinutes: { type: Number, required: true, min: 0 },
  date: { type: String, required: true }, // YYYY-MM-DD (date of sleep record)
  notes: { type: String, trim: true, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Sleep', sleepSchema);
