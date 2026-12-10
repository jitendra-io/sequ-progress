const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationTemplate = sequelize.define(
  'EvaluationTemplate',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    version: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 1,
    },
    kpi_weightage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 70.0,
    },
    behavioural_weightage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 30.0,
    },
    is_locked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'evaluation_templates',
    timestamps: true,
    underscored: true,
  }
);

module.exports = EvaluationTemplate;

