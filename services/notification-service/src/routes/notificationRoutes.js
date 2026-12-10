const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  idParamSchema,
  createNotificationSchema,
  notificationQuerySchema,
  updatePreferenceSchema,
} = require('../validations/notificationValidation');

router.use(authenticate);

router.get('/', validate(notificationQuerySchema, 'query'), notificationController.getNotifications);
router.post('/', authorize('ADMIN', 'HR', 'MANAGER', 'TEAM_LEAD'), validate(createNotificationSchema), notificationController.createNotification);
router.patch('/:id/read', validate(idParamSchema, 'params'), notificationController.markAsRead);
router.get('/preferences', notificationController.getPreferences);
router.put('/preferences', validate(updatePreferenceSchema), notificationController.updatePreferences);

module.exports = router;

