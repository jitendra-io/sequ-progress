const sequelize = require('../config/database');
const EvaluationCycle = require('./EvaluationCycle');
const EvaluationTemplate = require('./EvaluationTemplate');
const EvaluationCriteria = require('./EvaluationCriteria');
const EvaluationAssignment = require('./EvaluationAssignment');
const Evaluation = require('./Evaluation');
const EvaluationRating = require('./EvaluationRating');
const EvaluationReview = require('./EvaluationReview');
const EvaluationRevision = require('./EvaluationRevision');
const PerformanceResult = require('./PerformanceResult');
const EvaluationHistory = require('./EvaluationHistory');
const EmployeeAcknowledgement = require('./EmployeeAcknowledgement');

// Template <-> Criteria
EvaluationTemplate.hasMany(EvaluationCriteria, { foreignKey: 'template_id', as: 'criteria' });
EvaluationCriteria.belongsTo(EvaluationTemplate, { foreignKey: 'template_id', as: 'template' });

// Cycle <-> Assignment
EvaluationCycle.hasMany(EvaluationAssignment, { foreignKey: 'cycle_id', as: 'assignments' });
EvaluationAssignment.belongsTo(EvaluationCycle, { foreignKey: 'cycle_id', as: 'cycle' });

// Template <-> Assignment
EvaluationTemplate.hasMany(EvaluationAssignment, { foreignKey: 'template_id', as: 'assignments' });
EvaluationAssignment.belongsTo(EvaluationTemplate, { foreignKey: 'template_id', as: 'template' });

// Assignment <-> Evaluation
EvaluationAssignment.hasOne(Evaluation, { foreignKey: 'assignment_id', as: 'evaluation' });
Evaluation.belongsTo(EvaluationAssignment, { foreignKey: 'assignment_id', as: 'assignment' });

// Evaluation <-> Ratings
Evaluation.hasMany(EvaluationRating, { foreignKey: 'evaluation_id', as: 'ratings' });
EvaluationRating.belongsTo(Evaluation, { foreignKey: 'evaluation_id', as: 'evaluation' });
EvaluationCriteria.hasMany(EvaluationRating, { foreignKey: 'criteria_id', as: 'ratings' });
EvaluationRating.belongsTo(EvaluationCriteria, { foreignKey: 'criteria_id', as: 'criteria' });

// Evaluation <-> Reviews & Revisions
Evaluation.hasMany(EvaluationReview, { foreignKey: 'evaluation_id', as: 'reviews' });
EvaluationReview.belongsTo(Evaluation, { foreignKey: 'evaluation_id', as: 'evaluation' });

Evaluation.hasMany(EvaluationRevision, { foreignKey: 'evaluation_id', as: 'revisions' });
EvaluationRevision.belongsTo(Evaluation, { foreignKey: 'evaluation_id', as: 'evaluation' });

// Evaluation <-> Result, History, Acknowledgement
Evaluation.hasOne(PerformanceResult, { foreignKey: 'evaluation_id', as: 'result' });
PerformanceResult.belongsTo(Evaluation, { foreignKey: 'evaluation_id', as: 'evaluation' });

Evaluation.hasMany(EvaluationHistory, { foreignKey: 'evaluation_id', as: 'history' });
EvaluationHistory.belongsTo(Evaluation, { foreignKey: 'evaluation_id', as: 'evaluation' });

Evaluation.hasOne(EmployeeAcknowledgement, { foreignKey: 'evaluation_id', as: 'acknowledgement' });
EmployeeAcknowledgement.belongsTo(Evaluation, { foreignKey: 'evaluation_id', as: 'evaluation' });

module.exports = {
  sequelize,
  EvaluationCycle,
  EvaluationTemplate,
  EvaluationCriteria,
  EvaluationAssignment,
  Evaluation,
  EvaluationRating,
  EvaluationReview,
  EvaluationRevision,
  PerformanceResult,
  EvaluationHistory,
  EmployeeAcknowledgement,
};

