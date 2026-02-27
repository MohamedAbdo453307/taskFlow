const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");
const { createNotification } = require("../controllers/notificationController");
const asyncHandler = require("express-async-handler");
const CustomError = require("../utils/customError");
const Comment = require("../models/Comment");
const { sendEmail } = require("../utils/sendEmail");
const PDFGenerator = require("../utils/pdfGenerator");
const QRGenerator = require("../utils/qrGenerator");
exports.createTask = asyncHandler(async (req, res, next) => {
  const {
    title,
    description,
    project,
    assignedTo,
    status,
    priority,
    dueDate,
    tags,
  } = req.body;
  const existingProject = await Project.findById(project);
  if (!existingProject) {
    return next(new CustomError("Project not found ❌", 404));
  }

  const isOwner = existingProject.owner.toString() === req.user._id.toString();
  const isAdmin = existingProject.members.some(
    (m) => m.user.toString() === req.user._id.toString() && m.role === "admin",
  );

  if (!isOwner && !isAdmin) {
    return next(
      new CustomError("You don't have permission to add tasks ❌", 403),
    );
  }

  const user = await User.findById(assignedTo);
  if (!user) {
    return next(new CustomError("Assigned user not found ❌", 404));
  }
  const task = await Task.create({
    title,
    description,
    project,
    assignedTo,
    status,
    priority,
    dueDate,
    tags,
    createdBy: req.user._id,
  });
  if (assignedTo.toString() !== req.user._id.toString()) {
    await createNotification({
      user: task.assignedTo,
      title: "New Task Assigned",
      message: `You have been assigned a new task: ${task.title}`,
      type: "task_assigned",
      relatedTask: task._id,
    });
    try {
      await sendEmail({
        email: user.email,
        subject: "New Task Assigned",
        message: "You have a new task",
      });
    } catch (err) {
      return next(new CustomError("Email failed", 500));
    }
  }

  res.status(201).json({
    status: "success",
    message: "Task created successfully ✅",
    data: task,
  });
});
exports.getAllTasks = asyncHandler(async (req, res, next) => {
  const { status, project, assignedTo } = req.query;
  const limit = Number(req.query.limit) || 5;
  const page = Number(req.query.page) || 1;
  const skip = (page - 1) * limit;
  const filter = {};
  if (status) filter.status = status;
  if (project) filter.project = project;
  if (assignedTo) filter.assignedTo = assignedTo;
  const totalTasks = await Task.countDocuments({
    ...filter,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  });
  const tasks = await Task.find({
    ...filter,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  })
    .populate("project", "name status")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .limit(limit)
    .skip(skip);
  if (req.query?.download === "pdf") {
    const pdf = new PDFGenerator({
      type: "stream",
      res,
      fileName: `tasks--report.pdf`,
    });
    pdf.addTasksReport(tasks);
    return pdf.end();
  }
  res.status(200).json({
    status: "success",
    message: "Tasks fetched successfully ✅",
    results: tasks.length,
    page,
    totalPages: Math.ceil(totalTasks / limit),
    data: tasks,
  });
});
exports.getTaskById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const task = await Task.findOne({
    _id: id,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  })
    .populate("project", "name status")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  if (!task) {
    return next(
      new CustomError("Task not found or you don't have access ❌", 404),
    );
  }
 

  res.status(200).json({
    status: "success",
    message: "Task fetched successfully ✅",
    data: task,
  });
});
exports.updateTask = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const updates = req.body;

  const task = await Task.findOne({
    _id: id,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  });

  if (!task) {
    return next(
      new CustomError("Task not found or you don't have access ❌", 404),
    );
  }
  Object.keys(updates).forEach((key) => {
    task[key] = updates[key];
  });
  await task.save();
  const updatedTask = await Task.findById(task._id)
    .populate("project", "name status")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  res.status(200).json({
    status: "success",
    message: "Task updated successfully ✅",
    data: updatedTask,
  });
});
exports.deleteTask = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const task = await Task.findOneAndDelete({
    _id: id,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  });

  if (!task) {
    return next(
      new CustomError("Task not found or you don't have access ❌", 404),
    );
  }

  res.status(204).send();
});
exports.addComment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { comment } = req.body;

  const task = await Task.findOne({
    _id: id,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  });

  if (!task) {
    return next(
      new CustomError("Task not found or you don't have access ❌", 404),
    );
  }

  const newComment = await Comment.create({
    task: id,
    user: req.user._id,
    content: comment,
  });

  const populatedComment = await Comment.findById(newComment._id).populate(
    "user",
    "name email",
  );

  if (task.assignedTo.toString() !== req.user._id.toString()) {
    const assignedUser = await User.findById(task.assignedTo);

    await createNotification({
      user: task.assignedTo,
      title: "New Comment on Task",
      message: `${req.user.name} commented on task "${task.title}"`,
      type: "comment_added",
      relatedTask: task._id,
    });

    try {
      await sendEmail({
        email: assignedUser.email,
        subject: "New Comment on Task",
        message: `${req.user.name} commented on task "${task.title}"`,
      });
    } catch (err) {
      return next(new CustomError("Email failed", 500));
    }
  }

  res.status(201).json({
    status: "success",
    message: "Comment added successfully ✅",
    data: populatedComment,
  });
});
exports.getTaskComments = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const limit = Number(req.query.limit) || 5;
  const page = Number(req.query.page) || 1;
  const skip = (page - 1) * limit;
  const task = await Task.findOne({
    _id: id,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  });
  if (!task) {
    return next(
      new CustomError("Task not found or you don't have access ❌", 404),
    );
  }

  const totalComments = await Comment.countDocuments({ task: id });

  const comments = await Comment.find({ task: id })
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip);

  res.status(200).json({
    status: "success",
    message: "Comments fetched successfully ✅",
    results: comments.length,
    page,
    totalPages: Math.ceil(totalComments / limit),
    data: comments,
  });
});
exports.addAttachment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const task = await Task.findOne({
    _id: id,
    $or: [{ assignedTo: req.user._id }, { createdBy: req.user._id }],
  });

  if (!task) {
    return next(
      new CustomError("Task not found or you don't have access ❌", 404),
    );
  }

  if (!req.files || req.files.length === 0) {
    return next(new CustomError("Please upload an attachment ❌", 400));
  }

  const attachments = req.files.map((file) => ({
    filename: file.filename,
    path: `/uploads/tasks/${file.filename}`,
  }));

  task.attachments.push(...attachments);

  await task.save();
  res.status(201).json({
    status: "success",
    message: "Attachment uploaded successfully ✅",
    data: task.attachments,
  });
});
