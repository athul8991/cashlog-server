const mongoose = require('mongoose');
const { normalizeDate } = require('../utils/date');

const workDaySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
      set: normalizeDate,
    },
    wage: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true },
);

workDaySchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('WorkDay', workDaySchema);
