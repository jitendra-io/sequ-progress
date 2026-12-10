const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationHistory = sequelize.define(
  'EvaluationHistory',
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
    action: {
      type: DataTypes.STRING(80),
      allowNull: false,
    },
    from_status: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    to_status: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    actor_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    actor_role: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'evaluation_history',
    timestamps: true,
    underscored: true,
  }
);

module.exports = EvaluationHistory;

