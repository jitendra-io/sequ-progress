const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationCycle = sequelize.define(
  'EvaluationCycle',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
      unique: true,
    },
    frequency: {
      type: DataTypes.ENUM('MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'ANNUAL'),
      allowNull: false,
    },
    start_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    end_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    submission_deadline: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'ACTIVE', 'CLOSED'),
      defaultValue: 'DRAFT',
    },
    created_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
  },
  {
    tableName: 'evaluation_cycles',
    timestamps: true,
    underscored: true,
  }
);

module.exports = EvaluationCycle;

