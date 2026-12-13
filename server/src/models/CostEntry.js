const mongoose = require('mongoose');
const { PROVIDERS, CATEGORIES, MONTH_REGEX } = require('./constants');

const costEntrySchema = new mongoose.Schema(
  {
    provider: { type: String, enum: PROVIDERS, required: true },
    service: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, enum: CATEGORIES, default: 'other' },
    amount: { type: Number, required: true, min: 0, max: 10_000_000 }, // USD
    month: { type: String, required: true, match: MONTH_REGEX },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Most queries filter by month (and sometimes provider)
costEntrySchema.index({ month: 1, provider: 1 });

module.exports = mongoose.model('CostEntry', costEntrySchema);