import mongoose from 'mongoose';
import Notification from '../models/Notification.js';

export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = notifications.filter((item) => !item.isRead).length;

    return res.status(200).json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (error) {
    return next(error);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      const error = new Error('Invalid notification ID.');
      error.statusCode = 400;
      return next(error);
    }

    const notification = await Notification.findById(id);
    if (!notification) {
      const error = new Error('Notification not found.');
      error.statusCode = 404;
      return next(error);
    }

    if (notification.user.toString() !== req.user._id.toString()) {
      const error = new Error('Not authorized to update this notification.');
      error.statusCode = 403;
      return next(error);
    }

    notification.isRead = true;
    await notification.save();

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      notification,
    });
  } catch (error) {
    return next(error);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (error) {
    return next(error);
  }
};
