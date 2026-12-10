const sequelize = require('../config/database');
const Notification = require('./Notification');
const NotificationPreference = require('./NotificationPreference');
const ReportHistory = require('./ReportHistory');

module.exports = {
  sequelize,
  Notification,
  NotificationPreference,
  ReportHistory,
};

