const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Evaluation = sequelize.define(
  'Evaluation',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    assignment_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true,
    },
    cycle_id: {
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
      type: DataTypes.ENUM(
        'DRAFT',
        'SUBMITTED_TO_MANAGER',
        'REVISION_REQUESTED',
        'MANAGER_APPROVED',
        'COMPLETED'
      ),
      defaultValue: 'DRAFT',
    },
    overall_comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    submitted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'evaluations',
    timestamps: true,
    underscored: true,
  }
);

module.exports = Evaluation;

