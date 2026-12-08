const { Op } = require('sequelize');
const { Employee, Department, Team, Designation } = require('../models');

const employeeIncludes = [
  { model: Department, as: 'department', attributes: ['id', 'name'] },
  { model: Team, as: 'team', attributes: ['id', 'name'] },
  { model: Designation, as: 'designation', attributes: ['id', 'title'] },
  { model: Employee, as: 'teamLead', attributes: ['id', 'first_name', 'last_name', 'email'] },
  { model: Employee, as: 'manager', attributes: ['id', 'first_name', 'last_name', 'email'] },
];

async function createEmployee(req, res, next) {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

async function getEmployees(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const where = {};
    if (req.query.department_id) where.department_id = req.query.department_id;
    if (req.query.team_id) where.team_id = req.query.team_id;
    if (req.query.designation_id) where.designation_id = req.query.designation_id;
    if (req.query.status) where.status = req.query.status.toUpperCase();

    if (req.query.search) {
      const q = `%${req.query.search.trim()}%`;
      where[Op.or] = [
        { first_name: { [Op.like]: q } },
        { last_name: { [Op.like]: q } },
        { email: { [Op.like]: q } },
        { employee_code: { [Op.like]: q } },
      ];
    }

    const { count, rows } = await Employee.findAndCountAll({
      where,
      include: employeeIncludes,
      limit,
      offset,
      order: [['id', 'DESC']],
    });

    res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getEmployeeById(req, res, next) {
  try {
    const employee = await Employee.findByPk(req.params.id, {
      include: employeeIncludes,
    });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

async function updateEmployee(req, res, next) {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    await employee.update(req.body);
    res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

async function assignReviewers(req, res, next) {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    await employee.update({
      team_id: req.body.team_id !== undefined ? req.body.team_id : employee.team_id,
      team_lead_id: req.body.team_lead_id !== undefined ? req.body.team_lead_id : employee.team_lead_id,
      manager_id: req.body.manager_id !== undefined ? req.body.manager_id : employee.manager_id,
    });
    res.status(200).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
}

async function deleteEmployee(req, res, next) {
  try {
    const employee = await Employee.findByPk(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    await employee.destroy();
    res.status(200).json({ success: true, message: 'Employee deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  assignReviewers,
  deleteEmployee,
};

