const Joi = require('joi');

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

const createCycleSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  frequency: Joi.string().valid('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL').required(),
  start_date: Joi.date().iso().required(),
  end_date: Joi.date().iso().greater(Joi.ref('start_date')).required(),
  submission_deadline: Joi.date().iso().required(),
  status: Joi.string().valid('DRAFT', 'ACTIVE', 'CLOSED').default('DRAFT'),
});

const createAssignmentSchema = Joi.object({
  template_id: Joi.number().integer().positive().required(),
  employee_id: Joi.number().integer().positive().required(),
  team_lead_id: Joi.number().integer().positive().required(),
  manager_id: Joi.number().integer().positive().required(),
  hr_id: Joi.number().integer().positive().required(),
});

const criteriaItemSchema = Joi.object({
  category: Joi.string().valid('KPI', 'BEHAVIOURAL').required(),
  title: Joi.string().trim().min(2).max(150).required(),
  description: Joi.string().trim().allow(null, ''),
  weightage: Joi.number().positive().max(100).required(),
  max_rating: Joi.number().integer().min(1).max(10).default(5),
  is_required: Joi.boolean().default(true),
});

const createTemplateSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  version: Joi.number().integer().min(1).default(1),
  kpi_weightage: Joi.number().min(0).max(100).default(70),
  behavioural_weightage: Joi.number().min(0).max(100).default(30),
  criteria: Joi.array().items(criteriaItemSchema).min(1).required(),
});

const saveRatingsSchema = Joi.object({
  overall_comment: Joi.string().trim().allow(null, ''),
  ratings: Joi.array()
    .items(
      Joi.object({
        criteria_id: Joi.number().integer().positive().required(),
        rating: Joi.number().min(0).max(10).allow(null),
        is_not_applicable: Joi.boolean().default(false),
        comment: Joi.string().trim().allow(null, ''),
      })
    )
    .min(1)
    .required(),
});

const reviewDecisionSchema = Joi.object({
  decision: Joi.string().valid('APPROVED', 'REVISION_REQUESTED').required(),
  feedback: Joi.string().trim().allow(null, ''),
});

const acknowledgementSchema = Joi.object({
  comment: Joi.string().trim().allow(null, ''),
});

module.exports = {
  idParamSchema,
  createCycleSchema,
  createAssignmentSchema,
  createTemplateSchema,
  saveRatingsSchema,
  reviewDecisionSchema,
  acknowledgementSchema,
};

