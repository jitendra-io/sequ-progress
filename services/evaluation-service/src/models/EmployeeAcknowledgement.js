const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmployeeAcknowledgement = sequelize.define(
  'EmployeeAcknowledgement',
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
    employee_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    acknowledged_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'employee_acknowledgements',
    timestamps: true,
    underscored: true,
  }
);

module.exports = EmployeeAcknowledgement;

