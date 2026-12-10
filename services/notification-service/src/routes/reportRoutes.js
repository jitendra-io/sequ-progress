const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { idParamSchema, generateReportSchema } = require('../validations/notificationValidation');

router.use(authenticate);

router.post(
  '/performance',
  authorize('ADMIN', 'HR', 'MANAGER'),
  validate(generateReportSchema),
  reportController.generatePerformanceReport
);
router.get('/:id', authorize('ADMIN', 'HR', 'MANAGER'), validate(idParamSchema, 'params'), reportController.getReportById);

module.exports = router;

