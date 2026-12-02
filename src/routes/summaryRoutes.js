const { Router } = require('express');
const { query } = require('express-validator');
const summaryController = require('../controllers/summaryController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { MONTH_ONLY } = require('../utils/date');

const router = Router();

router.use(protect);

router.get(
  '/',
  [
    query('month')
      .optional()
      .matches(MONTH_ONLY)
      .withMessage('Month must use YYYY-MM format.'),
  ],
  validate,
  summaryController.getSummary,
);

module.exports = router;
