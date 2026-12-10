const { Notification, NotificationPreference } = require('../models');

async function getNotifications(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const where = { user_id: req.user.id };
    if (req.query.is_read !== undefined) {
      where.is_read = req.query.is_read === true || req.query.is_read === 'true';
    }

    const { count, rows } = await Notification.findAndCountAll({
      where,
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

async function createNotification(req, res, next) {
  try {
    const notification = await Notification.create(req.body);
    res.status(201).json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    await notification.update({ is_read: true, read_at: new Date() });
    res.status(200).json({ success: true, data: notification });
  } catch (err) {
    next(err);
  }
}

async function getPreferences(req, res, next) {
  try {
    const [preference] = await NotificationPreference.findOrCreate({
      where: { user_id: req.user.id },
      defaults: { user_id: req.user.id },
    });
    res.status(200).json({ success: true, data: preference });
  } catch (err) {
    next(err);
  }
}

async function updatePreferences(req, res, next) {
  try {
    const [preference] = await NotificationPreference.findOrCreate({
      where: { user_id: req.user.id },
      defaults: { user_id: req.user.id },
    });
    await preference.update(req.body);
    res.status(200).json({ success: true, data: preference });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getNotifications,
  createNotification,
  markAsRead,
  getPreferences,
  updatePreferences,
};

