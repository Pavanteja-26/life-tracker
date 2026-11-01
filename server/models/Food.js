const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mealType: { type: String, default: 'Snack', enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'] },
  calories: { type: Number, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);
