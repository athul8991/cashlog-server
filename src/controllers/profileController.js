const { toPublicUser } = require('../utils/user');
const { asyncHandler } = require('../utils/errors');

const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: toPublicUser(req.user) },
  });
});

const updateWage = asyncHandler(async (req, res) => {
  req.user.dailyWage = req.body.dailyWage;
  await req.user.save();

  res.json({
    success: true,
    data: { user: toPublicUser(req.user) },
  });
});

module.exports = { getProfile, updateWage };
