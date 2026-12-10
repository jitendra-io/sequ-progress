const {
  sequelize,
  Evaluation,
  EvaluationAssignment,
  EvaluationTemplate,
  EvaluationCriteria,
  EvaluationRating,
  EvaluationReview,
  EvaluationRevision,
  PerformanceResult,
  EvaluationHistory,
  EmployeeAcknowledgement,
} = require('../models');
const { calculatePerformanceScore } = require('../utils/scoreCalculator');

async function getEvaluations(req, res, next) {
  try {
    const where = {};
    if (req.user.role === 'TEAM_LEAD') where.team_lead_id = req.user.id;
    else if (req.user.role === 'MANAGER') where.manager_id = req.user.id;
    else if (req.user.role === 'EMPLOYEE') {
      where.employee_id = req.user.id;
      where.status = 'COMPLETED';
    }

    const evaluations = await Evaluation.findAll({
      where,
      include: [{ model: PerformanceResult, as: 'result' }],
      order: [['updated_at', 'DESC']],
    });

    res.status(200).json({ success: true, data: evaluations });
  } catch (err) {
    next(err);
  }
}

async function getEvaluationById(req, res, next) {
  try {
    const evaluation = await Evaluation.findByPk(req.params.id, {
      include: [
        { model: EvaluationRating, as: 'ratings', include: [{ model: EvaluationCriteria, as: 'criteria' }] },
        { model: EvaluationReview, as: 'reviews' },
        { model: EvaluationRevision, as: 'revisions' },
        { model: PerformanceResult, as: 'result' },
        { model: EmployeeAcknowledgement, as: 'acknowledgement' },
      ],
    });

    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Evaluation not found' });
    }

    res.status(200).json({ success: true, data: evaluation });
  } catch (err) {
    next(err);
  }
}

async function saveRatings(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const evaluation = await Evaluation.findByPk(req.params.id, { transaction: t });
    if (!evaluation) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Evaluation not found' });
    }

    if (!['DRAFT', 'REVISION_REQUESTED'].includes(evaluation.status)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Cannot edit ratings when evaluation status is ${evaluation.status}`,
      });
    }

    if (req.body.overall_comment !== undefined) {
      await evaluation.update({ overall_comment: req.body.overall_comment }, { transaction: t });
    }

    for (const item of req.body.ratings) {
      await EvaluationRating.upsert(
        {
          evaluation_id: evaluation.id,
          criteria_id: item.criteria_id,
          rating: item.is_not_applicable ? null : item.rating,
          is_not_applicable: Boolean(item.is_not_applicable),
          comment: item.comment || null,
        },
        { transaction: t }
      );
    }

    await t.commit();
    res.status(200).json({ success: true, message: 'Ratings saved' });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function submitEvaluation(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const evaluation = await Evaluation.findByPk(req.params.id, {
      include: [
        {
          model: EvaluationAssignment,
          as: 'assignment',
          include: [{ model: EvaluationTemplate, as: 'template' }],
        },
        {
          model: EvaluationRating,
          as: 'ratings',
          include: [{ model: EvaluationCriteria, as: 'criteria' }],
        },
      ],
      transaction: t,
    });

    if (!evaluation) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Evaluation not found' });
    }

    if (!['DRAFT', 'REVISION_REQUESTED'].includes(evaluation.status)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Cannot submit evaluation from status ${evaluation.status}`,
      });
    }

    const scoreData = calculatePerformanceScore(evaluation.ratings, evaluation.assignment.template);
    await PerformanceResult.upsert(
      {
        evaluation_id: evaluation.id,
        ...scoreData,
      },
      { transaction: t }
    );

    const prevStatus = evaluation.status;
    await evaluation.update(
      { status: 'SUBMITTED_TO_MANAGER', submitted_at: new Date() },
      { transaction: t }
    );

    await EvaluationHistory.create(
      {
        evaluation_id: evaluation.id,
        action: 'SUBMITTED_TO_MANAGER',
        from_status: prevStatus,
        to_status: 'SUBMITTED_TO_MANAGER',
        actor_id: req.user.id,
        actor_role: req.user.role,
      },
      { transaction: t }
    );

    await t.commit();
    res.status(200).json({ success: true, data: { status: 'SUBMITTED_TO_MANAGER', result: scoreData } });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function managerReview(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const evaluation = await Evaluation.findByPk(req.params.id, { transaction: t });
    if (!evaluation) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Evaluation not found' });
    }

    if (evaluation.status !== 'SUBMITTED_TO_MANAGER') {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Evaluation is not awaiting Manager review',
      });
    }

    const { decision, feedback } = req.body;
    const nextStatus = decision === 'APPROVED' ? 'MANAGER_APPROVED' : 'REVISION_REQUESTED';

    await EvaluationReview.create(
      {
        evaluation_id: evaluation.id,
        reviewer_id: req.user.id,
        reviewer_role: 'MANAGER',
        decision,
        feedback,
      },
      { transaction: t }
    );

    if (decision === 'REVISION_REQUESTED') {
      await EvaluationRevision.create(
        {
          evaluation_id: evaluation.id,
          requested_by: req.user.id,
          requested_by_role: 'MANAGER',
          reason: feedback || 'Revision requested by Manager',
        },
        { transaction: t }
      );
    }

    await evaluation.update({ status: nextStatus }, { transaction: t });

    await EvaluationHistory.create(
      {
        evaluation_id: evaluation.id,
        action: `MANAGER_${decision}`,
        from_status: 'SUBMITTED_TO_MANAGER',
        to_status: nextStatus,
        actor_id: req.user.id,
        actor_role: req.user.role,
        notes: feedback || null,
      },
      { transaction: t }
    );

    await t.commit();
    res.status(200).json({ success: true, data: { status: nextStatus } });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function hrReview(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const evaluation = await Evaluation.findByPk(req.params.id, { transaction: t });
    if (!evaluation) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Evaluation not found' });
    }

    if (evaluation.status !== 'MANAGER_APPROVED') {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Evaluation is not awaiting HR review',
      });
    }

    const { decision, feedback } = req.body;
    const nextStatus = decision === 'APPROVED' ? 'COMPLETED' : 'REVISION_REQUESTED';

    await EvaluationReview.create(
      {
        evaluation_id: evaluation.id,
        reviewer_id: req.user.id,
        reviewer_role: 'HR',
        decision,
        feedback,
      },
      { transaction: t }
    );

    if (decision === 'REVISION_REQUESTED') {
      await EvaluationRevision.create(
        {
          evaluation_id: evaluation.id,
          requested_by: req.user.id,
          requested_by_role: 'HR',
          reason: feedback || 'Revision requested by HR',
        },
        { transaction: t }
      );
    }

    await evaluation.update(
      {
        status: nextStatus,
        completed_at: decision === 'APPROVED' ? new Date() : null,
      },
      { transaction: t }
    );

    await EvaluationHistory.create(
      {
        evaluation_id: evaluation.id,
        action: `HR_${decision}`,
        from_status: 'MANAGER_APPROVED',
        to_status: nextStatus,
        actor_id: req.user.id,
        actor_role: req.user.role,
        notes: feedback || null,
      },
      { transaction: t }
    );

    await t.commit();
    res.status(200).json({ success: true, data: { status: nextStatus } });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function acknowledgeEvaluation(req, res, next) {
  try {
    const evaluation = await Evaluation.findByPk(req.params.id);
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Evaluation not found' });
    }

    if (evaluation.status !== 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'Only completed evaluations can be acknowledged',
      });
    }

    const acknowledgement = await EmployeeAcknowledgement.create({
      evaluation_id: evaluation.id,
      employee_id: req.user.id,
      comment: req.body.comment || null,
    });

    res.status(201).json({ success: true, data: acknowledgement });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getEvaluations,
  getEvaluationById,
  saveRatings,
  submitEvaluation,
  managerReview,
  hrReview,
  acknowledgeEvaluation,
};

