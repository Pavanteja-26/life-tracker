const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: [true, 'Food name is required'], trim: true },
  mealType: {
    type: String,
    default: 'Snack',
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
  },
  calories: { type: Number, default: null, min: [0, 'Calories cannot be negative'] },
  servingSize: { type: String, trim: true, default: '' },
  date: { type: String, required: true }, // YYYY-MM-DD
  loggedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Food', foodSchema);
