const express = require('express');
const router = express.Router();
const templateController = require('../controllers/templateController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { createTemplateSchema } = require('../validations/evaluationValidation');

router.use(authenticate);

router.get('/', templateController.getTemplates);
router.post('/', authorize('ADMIN', 'HR'), validate(createTemplateSchema), templateController.createTemplate);

module.exports = router;

