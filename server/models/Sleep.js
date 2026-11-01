const mongoose = require('mongoose');

const sleepSchema = new mongoose.Schema({
  sleepStart: { type: Date, required: true },
  wakeUp: { type: Date, required: true },
  durationMinutes: { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Sleep', sleepSchema);
