const Task = require("../models/Task");
const asyncHandler = require("express-async-handler");
exports.getDashboardStats = asyncHandler(async (req, res, next) => {
  const today = new Date();
  const stats = await Task.aggregate([
    {
      $match: {
        $or: [
          { createdBy: req.user._id },
          {
            assignedTo: req.user._id,
          },
        ],
      },
    },
    {
      $group: {
        _id: null,
        totalTasks: { $sum: 1 },
        todoTasks: { $sum: { $cond: [{ $eq: ["$status", "todo"] }, 1, 0] } },
        inProgressTasks: {
          $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] },
        },
        doneTasks: {
          $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] },
        },
        overdueTasks: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $lt: ["$dueDate", today] },
                  { $ne: ["$status", "done"] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalTasks: 1,
        todoTasks: 1,
        inProgressTasks: 1,
        doneTasks: 1,
        overdueTasks: 1,
      },
    },
  ]);

  res.status(200).json({
    status: "success",
    data: stats[0] || {
      totalTasks: 0,
      todoTasks: 0,
      inProgressTasks: 0,
      doneTasks: 0,
      overdueTasks: 0,
    },
  });
});
exports.getUpcomingTasks = asyncHandler(async (req, res, next) => {
  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(today.getDate() + 7);
  const tasks = await Task.find({
    $or: [
      { createdBy: req.user._id },
      {
        assignedTo: req.user._id,
      },
    ],
    status: { $ne: "done" },
    dueDate: { $gte: today, $lte: nextWeek },
  })
    .populate("project", "name status")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .sort({ dueDate: 1 });

  res.status(200).json({
    status: "success",
    results: tasks.length,
    data: tasks,
  });
});
exports.getOverdueTasks = asyncHandler(async (req, res, next) => {
  const today = new Date();
  const tasks = await Task.find({
    $or: [
      { createdBy: req.user._id },
      {
        assignedTo: req.user._id,
      },
    ],
    status: { $ne: "done" },
    dueDate: { $lt: today },
  })
    .populate("project", "name status")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .sort({ dueDate: 1 });
  res.status(200).json({
    status: "success",
    results: tasks.length,
    data: tasks,
  });
});
