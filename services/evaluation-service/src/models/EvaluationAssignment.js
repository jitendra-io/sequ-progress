const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationAssignment = sequelize.define(
  'EvaluationAssignment',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    cycle_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    template_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    employee_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    team_lead_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    manager_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    hr_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('ASSIGNED', 'IN_PROGRESS', 'COMPLETED'),
      defaultValue: 'ASSIGNED',
    },
  },
  {
    tableName: 'evaluation_assignments',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['cycle_id', 'employee_id'],
      },
    ],
  }
);

module.exports = EvaluationAssignment;

