const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../utils/token');
const { toPublicUser } = require('../utils/user');
const { ApiError, asyncHandler } = require('../utils/errors');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, dailyWage } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await User.exists({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'This email is already registered.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    dailyWage,
  });

  res.status(201).json({
    success: true,
    data: {
      token: signToken(user),
      user: toPublicUser(user),
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email });

  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  res.json({
    success: true,
    data: {
      token: signToken(user),
      user: toPublicUser(user),
    },
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { user: toPublicUser(req.user) },
  });
});

module.exports = { login, me, register };
