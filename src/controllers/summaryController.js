const WorkDay = require('../models/WorkDay');
const Advance = require('../models/Advance');
const { ApiError, asyncHandler } = require('../utils/errors');
const { currentMonthKey, monthRange, toDateKey } = require('../utils/date');

const getSummary = asyncHandler(async (req, res) => {
  const monthKey = req.query.month || currentMonthKey();
  const range = monthRange(monthKey);

  if (!range) {
    throw new ApiError(422, 'Month must use YYYY-MM format.');
  }

  const [days, advances] = await Promise.all([
    WorkDay.find({ user: req.user._id }).lean(),
    Advance.find({ user: req.user._id }).lean(),
  ]);

  const totalSalary = days.reduce((sum, day) => sum + day.wage, 0);
  const totalAdvance = advances.reduce((sum, advance) => sum + advance.amount, 0);

  const monthDays = days.filter((day) => {
    const key = toDateKey(day.date).slice(0, 7);
    return key === monthKey;
  });
  const monthSalary = monthDays.reduce((sum, day) => sum + day.wage, 0);

  res.json({
    success: true,
    data: {
      totalDays: days.length,
      totalSalary,
      totalAdvance,
      remaining: totalSalary - totalAdvance,
      monthDays: monthDays.length,
      monthSalary,
      month: monthKey,
      rangeStart: toDateKey(range.start),
      rangeEnd: toDateKey(
        new Date(range.end.getTime() - 24 * 60 * 60 * 1000),
      ),
    },
  });
});

module.exports = { getSummary };
