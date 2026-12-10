const { sequelize, EvaluationTemplate, EvaluationCriteria } = require('../models');

async function createTemplate(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { name, version, kpi_weightage, behavioural_weightage, criteria } = req.body;

    if (Number(kpi_weightage) + Number(behavioural_weightage) !== 100) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'kpi_weightage + behavioural_weightage must equal 100',
      });
    }

    const template = await EvaluationTemplate.create(
      { name, version, kpi_weightage, behavioural_weightage },
      { transaction: t }
    );

    const criteriaRows = criteria.map((c) => ({ ...c, template_id: template.id }));
    await EvaluationCriteria.bulkCreate(criteriaRows, { transaction: t });

    await t.commit();

    const fullTemplate = await EvaluationTemplate.findByPk(template.id, {
      include: [{ model: EvaluationCriteria, as: 'criteria' }],
    });
    res.status(201).json({ success: true, data: fullTemplate });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function getTemplates(req, res, next) {
  try {
    const templates = await EvaluationTemplate.findAll({
      include: [{ model: EvaluationCriteria, as: 'criteria' }],
      order: [['created_at', 'DESC']],
    });
    res.status(200).json({ success: true, data: templates });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTemplate,
  getTemplates,
};

