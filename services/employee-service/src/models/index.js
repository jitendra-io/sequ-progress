const sequelize = require('../config/database');
const Department = require('./Department');
const Designation = require('./Designation');
const Team = require('./Team');
const Employee = require('./Employee');

// Department <-> Team
Department.hasMany(Team, { foreignKey: 'department_id', as: 'teams' });
Team.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// Department <-> Employee
Department.hasMany(Employee, { foreignKey: 'department_id', as: 'employees' });
Employee.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// Designation <-> Employee
Designation.hasMany(Employee, { foreignKey: 'designation_id', as: 'employees' });
Employee.belongsTo(Designation, { foreignKey: 'designation_id', as: 'designation' });

// Team <-> Employee
Team.hasMany(Employee, { foreignKey: 'team_id', as: 'members' });
Employee.belongsTo(Team, { foreignKey: 'team_id', as: 'team' });

// Self-referencing reporting relationships
Employee.belongsTo(Employee, { foreignKey: 'team_lead_id', as: 'teamLead' });
Employee.belongsTo(Employee, { foreignKey: 'manager_id', as: 'manager' });

module.exports = {
  sequelize,
  Department,
  Designation,
  Team,
  Employee,
};

