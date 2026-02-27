const mongoose = require("mongoose");
const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["task_assigned", "comment_added", "deadline_approaching"],
      required: true,
    },
    message: {
      type: String,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    relatedTask: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },
  },

  { timestamps: true },
);
notificationSchema.index({ user: 1, isRead: false });
const Notification = mongoose.model("Notification", notificationSchema);
module.exports = Notification;
