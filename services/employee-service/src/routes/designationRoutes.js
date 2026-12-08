const express = require('express');
const router = express.Router();
const designationController = require('../controllers/designationController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { designationSchema, idParamSchema } = require('../validations/employeeValidation');

router.use(authenticate);

router.get('/', designationController.getDesignations);
router.get('/:id', validate(idParamSchema, 'params'), designationController.getDesignationById);
router.post('/', authorize('ADMIN', 'HR'), validate(designationSchema), designationController.createDesignation);
router.put(
  '/:id',
  authorize('ADMIN', 'HR'),
  validate(idParamSchema, 'params'),
  validate(designationSchema),
  designationController.updateDesignation
);
router.delete(
  '/:id',
  authorize('ADMIN', 'HR'),
  validate(idParamSchema, 'params'),
  designationController.deleteDesignation
);

module.exports = router;
