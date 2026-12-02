const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const { ApiError } = require('../utils/errors');

async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return next(new ApiError(401, 'Authorization token is required.'));
  }

  try {
    const payload = jwt.verify(match[1], env.jwtSecret);
    const user = await User.findById(payload.sub).select('-passwordHash');

    if (!user) {
      return next(new ApiError(401, 'User no longer exists.'));
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired token.'));
  }
}

module.exports = { protect };
