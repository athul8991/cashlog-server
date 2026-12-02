const { Router } = require('express');
const { body, param } = require('express-validator');
const workdayController = require('../controllers/workdayController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { DATE_ONLY } = require('../utils/date');

const router = Router();

router.use(protect);

router.get('/', workdayController.list);

router.post(
  '/',
  [
    body('date')
      .matches(DATE_ONLY)
      .withMessage('Date must use YYYY-MM-DD format.'),
    body('wage')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Wage must be zero or more.')
      .toInt(),
  ],
  validate,
  workdayController.create,
);

router.delete(
  '/:date',
  [
    param('date')
      .matches(DATE_ONLY)
      .withMessage('Date must use YYYY-MM-DD format.'),
  ],
  validate,
  workdayController.remove,
);

module.exports = router;
