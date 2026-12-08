const { Designation } = require('../models');

async function createDesignation(req, res, next) {
  try {
    const designation = await Designation.create(req.body);
    res.status(201).json({ success: true, data: designation });
  } catch (err) {
    next(err);
  }
}

async function getDesignations(req, res, next) {
  try {
    const designations = await Designation.findAll({ order: [['title', 'ASC']] });
    res.status(200).json({ success: true, data: designations });
  } catch (err) {
    next(err);
  }
}

async function getDesignationById(req, res, next) {
  try {
    const designation = await Designation.findByPk(req.params.id);
    if (!designation) {
      return res.status(404).json({ success: false, message: 'Designation not found' });
    }
    res.status(200).json({ success: true, data: designation });
  } catch (err) {
    next(err);
  }
}

async function updateDesignation(req, res, next) {
  try {
    const designation = await Designation.findByPk(req.params.id);
    if (!designation) {
      return res.status(404).json({ success: false, message: 'Designation not found' });
    }
    await designation.update(req.body);
    res.status(200).json({ success: true, data: designation });
  } catch (err) {
    next(err);
  }
}

async function deleteDesignation(req, res, next) {
  try {
    const designation = await Designation.findByPk(req.params.id);
    if (!designation) {
      return res.status(404).json({ success: false, message: 'Designation not found' });
    }
    await designation.destroy();
    res.status(200).json({ success: true, message: 'Designation deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createDesignation,
  getDesignations,
  getDesignationById,
  updateDesignation,
  deleteDesignation,
};

