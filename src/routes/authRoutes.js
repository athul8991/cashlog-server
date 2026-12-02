const { Router } = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email')
      .isEmail()
      .withMessage('A valid email is required.')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 4 })
      .withMessage('Password must be at least 4 characters.'),
    body('dailyWage')
      .isInt({ min: 0 })
      .withMessage('Daily wage must be zero or more.')
      .toInt(),
  ],
  validate,
  authController.register,
);

router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .withMessage('A valid email is required.')
      .normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validate,
  authController.login,
);

router.get('/me', protect, authController.me);

module.exports = router;
