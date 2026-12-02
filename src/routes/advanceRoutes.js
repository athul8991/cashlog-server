const { Router } = require('express');
const { body, param } = require('express-validator');
const advanceController = require('../controllers/advanceController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { DATE_ONLY } = require('../utils/date');

const router = Router();

router.use(protect);

router.get('/', advanceController.list);

router.post(
  '/',
  [
    body('amount')
      .isInt({ min: 1 })
      .withMessage('Amount must be greater than zero.')
      .toInt(),
    body('note').optional({ checkFalsy: true }).trim().isString(),
    body('date')
      .optional()
      .matches(DATE_ONLY)
      .withMessage('Date must use YYYY-MM-DD format.'),
  ],
  validate,
  advanceController.create,
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid advance id.')],
  validate,
  advanceController.remove,
);

module.exports = router;
