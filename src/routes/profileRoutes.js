const { Router } = require('express');
const { body } = require('express-validator');
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

router.use(protect);

router.get('/', profileController.getProfile);

router.patch(
  '/wage',
  [
    body('dailyWage')
      .isInt({ min: 0 })
      .withMessage('Daily wage must be zero or more.')
      .toInt(),
  ],
  validate,
  profileController.updateWage,
);

module.exports = router;
