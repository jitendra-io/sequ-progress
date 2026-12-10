const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EvaluationRating = sequelize.define(
  'EvaluationRating',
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
    criteria_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    rating: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
    },
    is_not_applicable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'evaluation_ratings',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['evaluation_id', 'criteria_id'],
      },
    ],
  }
);

module.exports = EvaluationRating;

