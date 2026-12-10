const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PerformanceResult = sequelize.define(
  'PerformanceResult',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    evaluation_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true,
    },
    kpi_score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
    },
    behavioural_score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
    },
    overall_score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
    },
    grade: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    calculation_version: {
      type: DataTypes.STRING(20),
      defaultValue: 'v1.0',
    },
  },
  {
    tableName: 'performance_results',
    timestamps: true,
    underscored: true,
  }
);

module.exports = PerformanceResult;

