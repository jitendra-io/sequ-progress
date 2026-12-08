const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { departmentSchema, idParamSchema } = require('../validations/employeeValidation');

router.use(authenticate);

router.get('/', departmentController.getDepartments);
router.get('/:id', validate(idParamSchema, 'params'), departmentController.getDepartmentById);
router.post('/', authorize('ADMIN', 'HR'), validate(departmentSchema), departmentController.createDepartment);
router.put(
  '/:id',
  authorize('ADMIN', 'HR'),
  validate(idParamSchema, 'params'),
  validate(departmentSchema),
  departmentController.updateDepartment
);
router.delete('/:id', authorize('ADMIN', 'HR'), validate(idParamSchema, 'params'), departmentController.deleteDepartment);

module.exports = router;
