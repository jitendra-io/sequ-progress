const express = require('express');
const router = express.Router();
const cycleController = require('../controllers/cycleController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { idParamSchema, createCycleSchema, createAssignmentSchema } = require('../validations/evaluationValidation');

router.use(authenticate);

router.get('/', cycleController.getCycles);
router.post('/', authorize('ADMIN', 'HR'), validate(createCycleSchema), cycleController.createCycle);
router.post(
  '/:id/assignments',
  authorize('ADMIN', 'HR'),
  validate(idParamSchema, 'params'),
  validate(createAssignmentSchema),
  cycleController.assignEmployee
);

module.exports = router;

