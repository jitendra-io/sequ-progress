const { sequelize, EvaluationCycle, EvaluationAssignment, Evaluation } = require('../models');

async function createCycle(req, res, next) {
  try {
    const cycle = await EvaluationCycle.create({
      ...req.body,
      created_by: req.user.id,
    });
    res.status(201).json({ success: true, data: cycle });
  } catch (err) {
    next(err);
  }
}

async function getCycles(req, res, next) {
  try {
    const cycles = await EvaluationCycle.findAll({ order: [['created_at', 'DESC']] });
    res.status(200).json({ success: true, data: cycles });
  } catch (err) {
    next(err);
  }
}

async function assignEmployee(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const cycle = await EvaluationCycle.findByPk(req.params.id, { transaction: t });
    if (!cycle) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Evaluation cycle not found' });
    }

    const assignment = await EvaluationAssignment.create(
      {
        cycle_id: cycle.id,
        ...req.body,
      },
      { transaction: t }
    );

    const evaluation = await Evaluation.create(
      {
        assignment_id: assignment.id,
        cycle_id: cycle.id,
        employee_id: req.body.employee_id,
        team_lead_id: req.body.team_lead_id,
        manager_id: req.body.manager_id,
        hr_id: req.body.hr_id,
        status: 'DRAFT',
      },
      { transaction: t }
    );

    await t.commit();
    res.status(201).json({ success: true, data: { assignment, evaluation } });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

module.exports = {
  createCycle,
  getCycles,
  assignEmployee,
};

