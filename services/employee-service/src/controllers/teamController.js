const { Team, Department } = require('../models');

async function createTeam(req, res, next) {
  try {
    const team = await Team.create(req.body);
    res.status(201).json({ success: true, data: team });
  } catch (err) {
    next(err);
  }
}

async function getTeams(req, res, next) {
  try {
    const where = {};
    if (req.query.department_id) {
      where.department_id = req.query.department_id;
    }

    const teams = await Team.findAll({
      where,
      include: [{ model: Department, as: 'department', attributes: ['id', 'name'] }],
      order: [['name', 'ASC']],
    });
    res.status(200).json({ success: true, data: teams });
  } catch (err) {
    next(err);
  }
}

async function getTeamById(req, res, next) {
  try {
    const team = await Team.findByPk(req.params.id, {
      include: [{ model: Department, as: 'department', attributes: ['id', 'name'] }],
    });
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }
    res.status(200).json({ success: true, data: team });
  } catch (err) {
    next(err);
  }
}

async function updateTeam(req, res, next) {
  try {
    const team = await Team.findByPk(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }
    await team.update(req.body);
    res.status(200).json({ success: true, data: team });
  } catch (err) {
    next(err);
  }
}

async function deleteTeam(req, res, next) {
  try {
    const team = await Team.findByPk(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }
    await team.destroy();
    res.status(200).json({ success: true, message: 'Team deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTeam,
  getTeams,
  getTeamById,
  updateTeam,
  deleteTeam,
};

