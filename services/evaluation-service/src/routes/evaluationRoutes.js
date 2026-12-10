const express = require('express');
const router = express.Router();
const evaluationController = require('../controllers/evaluationController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  idParamSchema,
  saveRatingsSchema,
  reviewDecisionSchema,
  acknowledgementSchema,
} = require('../validations/evaluationValidation');

router.use(authenticate);

router.get('/', evaluationController.getEvaluations);
router.get('/:id', validate(idParamSchema, 'params'), evaluationController.getEvaluationById);
router.put(
  '/:id/ratings',
  authorize('TEAM_LEAD'),
  validate(idParamSchema, 'params'),
  validate(saveRatingsSchema),
  evaluationController.saveRatings
);
router.post(
  '/:id/submit',
  authorize('TEAM_LEAD'),
  validate(idParamSchema, 'params'),
  evaluationController.submitEvaluation
);
router.post(
  '/:id/manager-review',
  authorize('MANAGER'),
  validate(idParamSchema, 'params'),
  validate(reviewDecisionSchema),
  evaluationController.managerReview
);
router.post(
  '/:id/hr-review',
  authorize('HR'),
  validate(idParamSchema, 'params'),
  validate(reviewDecisionSchema),
  evaluationController.hrReview
);
router.post(
  '/:id/acknowledgement',
  authorize('EMPLOYEE'),
  validate(idParamSchema, 'params'),
  validate(acknowledgementSchema),
  evaluationController.acknowledgeEvaluation
);

module.exports = router;

