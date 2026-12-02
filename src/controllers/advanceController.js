const Advance = require('../models/Advance');
const { ApiError, asyncHandler } = require('../utils/errors');
const { normalizeDate, toDateKey } = require('../utils/date');

function toAdvanceDto(advance) {
  return {
    id: advance._id.toString(),
    amount: advance.amount,
    note: advance.note || '',
    date: toDateKey(advance.date),
  };
}

const list = asyncHandler(async (req, res) => {
  const advances = await Advance.find({ user: req.user._id })
    .sort({ date: -1 })
    .lean();

  res.json({
    success: true,
    data: advances.map(toAdvanceDto),
  });
});

const create = asyncHandler(async (req, res) => {
  const advance = await Advance.create({
    user: req.user._id,
    amount: req.body.amount,
    note: req.body.note || '',
    date: normalizeDate(req.body.date || new Date()),
  });

  res.status(201).json({
    success: true,
    data: toAdvanceDto(advance),
  });
});

const remove = asyncHandler(async (req, res) => {
  const advance = await Advance.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!advance) {
    throw new ApiError(404, 'Advance not found.');
  }

  res.json({
    success: true,
    data: { id: advance._id.toString() },
  });
});

module.exports = { create, list, remove };
