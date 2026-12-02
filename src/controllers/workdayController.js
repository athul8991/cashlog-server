const WorkDay = require('../models/WorkDay');
const { ApiError, asyncHandler } = require('../utils/errors');
const { normalizeDate, toDateKey } = require('../utils/date');

function toWorkDayDto(day) {
  return {
    date: toDateKey(day.date),
    wage: day.wage,
  };
}

const list = asyncHandler(async (req, res) => {
  const days = await WorkDay.find({ user: req.user._id })
    .sort({ date: -1 })
    .lean();

  res.json({
    success: true,
    data: days.map(toWorkDayDto),
  });
});

const create = asyncHandler(async (req, res) => {
  const date = normalizeDate(req.body.date);
  const wage = req.body.wage ?? req.user.dailyWage;

  const existing = await WorkDay.exists({ user: req.user._id, date });
  if (existing) {
    throw new ApiError(409, 'A workday already exists for this date.');
  }

  const day = await WorkDay.create({
    user: req.user._id,
    date,
    wage,
  });

  res.status(201).json({
    success: true,
    data: toWorkDayDto(day),
  });
});

const remove = asyncHandler(async (req, res) => {
  const date = normalizeDate(req.params.date);

  const day = await WorkDay.findOneAndDelete({
    user: req.user._id,
    date,
  });

  if (!day) {
    throw new ApiError(404, 'Workday not found.');
  }

  res.json({
    success: true,
    data: { date: toDateKey(day.date) },
  });
});

module.exports = { create, list, remove };
