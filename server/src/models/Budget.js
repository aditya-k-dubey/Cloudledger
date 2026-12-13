const mongoose = require('mongoose');
const { MONTH_REGEX } = require('./constants');

const budgetSchema = new mongoose.Schema(
  {
    month: { type: String, required: true, unique: true, match: MONTH_REGEX },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Budget', budgetSchema);