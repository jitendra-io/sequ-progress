const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReportHistory = sequelize.define(
  'ReportHistory',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    requested_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    report_type: {
      type: DataTypes.ENUM('PERFORMANCE_SUMMARY', 'EVALUATION_DETAIL', 'CYCLE_OVERVIEW'),
      allowNull: false,
    },
    format: {
      type: DataTypes.ENUM('PDF', 'EXCEL'),
      allowNull: false,
    },
    cycle_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    filters: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    file_path: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED'),
      defaultValue: 'PENDING',
    },
  },
  {
    tableName: 'report_history',
    timestamps: true,
    underscored: true,
  }
);

module.exports = ReportHistory;

