
const asyncHandler = require("express-async-handler");
const CustomError = require("../utils/customError");
const Notification = require("../models/Notification");
exports.createNotification = async ({
  user,
  title,
  message,
  type,
  relatedTask,
}) => {
  await Notification.create({
    user,
    title,
    message,
    type,
    relatedTask,
  });
};
exports.getNotifications = asyncHandler(async (req, res, next) => {
  const notifications = await Notification.find({
    user: req.user._id,
  })
    .sort({ createdAt: -1 })
    .populate("relatedTask", "title status");

  res.status(200).json({
    status: "success",
    results: notifications.length,
    data: notifications,
  });
});
exports.markNotificationAsRead = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    return next(new CustomError("Notification not found ❌", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Notification marked as read ✅",
    data: notification,
  });
});
exports.deleteNotification = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const notification = await Notification.findOneAndDelete({
    _id: id,
    user: req.user._id,
  });

  if (!notification) {
    return next(new CustomError("Notification not found ❌", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Notification deleted ✅",
  });
});