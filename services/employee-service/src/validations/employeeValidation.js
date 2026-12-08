const Joi = require('joi');

const departmentSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  code: Joi.string().trim().max(30).allow(null, ''),
  description: Joi.string().trim().allow(null, ''),
  is_active: Joi.boolean(),
});

const designationSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  level: Joi.number().integer().min(1).allow(null),
  description: Joi.string().trim().allow(null, ''),
  is_active: Joi.boolean(),
});

const teamSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  department_id: Joi.number().integer().positive().required(),
  team_lead_id: Joi.number().integer().positive().allow(null),
  manager_id: Joi.number().integer().positive().allow(null),
  is_active: Joi.boolean(),
});

const createEmployeeSchema = Joi.object({
  user_id: Joi.number().integer().positive().allow(null),
  employee_code: Joi.string().trim().min(2).max(50).required(),
  first_name: Joi.string().trim().min(1).max(100).required(),
  last_name: Joi.string().trim().min(1).max(100).required(),
  email: Joi.string().email().max(150).required(),
  phone: Joi.string().trim().max(30).allow(null, ''),
  department_id: Joi.number().integer().positive().allow(null),
  team_id: Joi.number().integer().positive().allow(null),
  designation_id: Joi.number().integer().positive().allow(null),
  team_lead_id: Joi.number().integer().positive().allow(null),
  manager_id: Joi.number().integer().positive().allow(null),
  date_of_joining: Joi.date().iso().allow(null),
  status: Joi.string().valid('ACTIVE', 'INACTIVE'),
});

const updateEmployeeSchema = createEmployeeSchema.fork(
  ['employee_code', 'first_name', 'last_name', 'email'],
  (schema) => schema.optional()
);

const assignReviewersSchema = Joi.object({
  team_id: Joi.number().integer().positive().allow(null),
  team_lead_id: Joi.number().integer().positive().allow(null),
  manager_id: Joi.number().integer().positive().allow(null),
});

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

const teamQuerySchema = Joi.object({
  department_id: Joi.number().integer().positive(),
});

const employeeQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().max(100).allow(''),
  department_id: Joi.number().integer().positive(),
  team_id: Joi.number().integer().positive(),
  designation_id: Joi.number().integer().positive(),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'active', 'inactive'),
});

module.exports = {
  departmentSchema,
  designationSchema,
  teamSchema,
  createEmployeeSchema,
  updateEmployeeSchema,
  assignReviewersSchema,
  idParamSchema,
  teamQuerySchema,
  employeeQuerySchema,
};

