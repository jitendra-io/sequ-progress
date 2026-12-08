const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  createEmployeeSchema,
  updateEmployeeSchema,
  assignReviewersSchema,
  idParamSchema,
  employeeQuerySchema,
} = require('../validations/employeeValidation');

router.use(authenticate);

router.get('/', validate(employeeQuerySchema, 'query'), employeeController.getEmployees);
router.get('/:id', validate(idParamSchema, 'params'), employeeController.getEmployeeById);
router.post('/', authorize('ADMIN', 'HR'), validate(createEmployeeSchema), employeeController.createEmployee);
router.put(
  '/:id',
  authorize('ADMIN', 'HR'),
  validate(idParamSchema, 'params'),
  validate(updateEmployeeSchema),
  employeeController.updateEmployee
);
router.patch(
  '/:id/assign-reviewers',
  authorize('ADMIN', 'HR'),
  validate(idParamSchema, 'params'),
  validate(assignReviewersSchema),
  employeeController.assignReviewers
);
router.delete('/:id', authorize('ADMIN', 'HR'), validate(idParamSchema, 'params'), employeeController.deleteEmployee);

module.exports = router;
