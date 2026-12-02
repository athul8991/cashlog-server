const mongoose = require('mongoose');
const { normalizeDate } = require('../utils/date');

const advanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    date: {
      type: Date,
      required: true,
      set: normalizeDate,
      default: () => normalizeDate(new Date()),
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Advance', advanceSchema);
