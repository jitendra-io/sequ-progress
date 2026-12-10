const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationCriteria = sequelize.define(
  'EvaluationCriteria',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    template_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    category: {
      type: DataTypes.ENUM('KPI', 'BEHAVIOURAL'),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    weightage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
    },
    max_rating: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      defaultValue: 5,
    },
    is_required: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: 'evaluation_criteria',
    timestamps: true,
    underscored: true,
  }
);

module.exports = EvaluationCriteria;

