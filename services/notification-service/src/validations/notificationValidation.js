const Joi = require('joi');

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

const createNotificationSchema = Joi.object({
  user_id: Joi.number().integer().positive().required(),
  type: Joi.string().trim().min(2).max(50).required(),
  title: Joi.string().trim().min(2).max(150).required(),
  message: Joi.string().trim().min(1).required(),
  channel: Joi.string().valid('IN_APP', 'EMAIL', 'BOTH').default('IN_APP'),
  reference_type: Joi.string().trim().max(50).allow(null, ''),
  reference_id: Joi.number().integer().positive().allow(null),
});

const notificationQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  is_read: Joi.boolean(),
});

const updatePreferenceSchema = Joi.object({
  in_app_enabled: Joi.boolean(),
  email_enabled: Joi.boolean(),
  reminder_enabled: Joi.boolean(),
}).min(1);

const generateReportSchema = Joi.object({
  report_type: Joi.string()
    .valid('PERFORMANCE_SUMMARY', 'EVALUATION_DETAIL', 'CYCLE_OVERVIEW')
    .required(),
  format: Joi.string().valid('PDF', 'EXCEL').required(),
  cycle_id: Joi.number().integer().positive().allow(null),
  filters: Joi.object().allow(null),
});

module.exports = {
  idParamSchema,
  createNotificationSchema,
  notificationQuerySchema,
  updatePreferenceSchema,
  generateReportSchema,
};

