const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationReview = sequelize.define(
  'EvaluationReview',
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
    reviewer_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    reviewer_role: {
      type: DataTypes.ENUM('MANAGER', 'HR'),
      allowNull: false,
    },
    decision: {
      type: DataTypes.ENUM('APPROVED', 'REVISION_REQUESTED'),
      allowNull: false,
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewed_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'evaluation_reviews',
    timestamps: true,
    underscored: true,
  }
);

module.exports = EvaluationReview;

