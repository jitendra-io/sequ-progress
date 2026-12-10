const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationRevision = sequelize.define(
  'EvaluationRevision',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    evaluation_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    requested_by: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    requested_by_role: {
      type: DataTypes.ENUM('MANAGER', 'HR'),
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'evaluation_revisions',
    timestamps: true,
    underscored: true,
  }
);

module.exports = EvaluationRevision;

