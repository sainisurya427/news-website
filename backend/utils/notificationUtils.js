const Notification = require('../models/Notification');

// Create notification
exports.createNotification = async (userId, title, message, type, link) => {
  try {
    await Notification.create({
      user: userId,
      title,
      message,
      type,
      link
    });
  } catch (err) {
    console.error('Error creating notification:', err);
  }
};

// Send multiple notifications
exports.bulkCreateNotifications = async (notifications) => {
  try {
    await Notification.insertMany(notifications);
  } catch (err) {
    console.error('Error creating bulk notifications:', err);
  }
};