const { body, param ,query} = require("express-validator");

exports.createTaskValidator = [
  body("title")
    .notEmpty()
    .withMessage("Task title is required"),

  body("project")
    .notEmpty()
    .withMessage("Project ID is required")
    .isMongoId()
    .withMessage("Invalid Project ID format"),

  body("assignedTo")
    .notEmpty()
    .withMessage("Assigned user is required")
    .isMongoId()
    .withMessage("Invalid User ID format"),

  body("status")
    .optional()
    .isIn(["todo", "in_progress", "done"])
    .withMessage("Status must be one of: todo, in_progress, done"),

  body("priority")
    .optional()
    .isIn(["low", "medium", "high"])
    .withMessage("Priority must be one of: low, medium, high"),

  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Due date must be in ISO 8601 format: YYYY-MM-DD"),
];
exports.getTaskByIdValidator = [
  param("id")
    .notEmpty()
    .withMessage("Task ID is required")
    .isMongoId()
    .withMessage("Invalid Task ID format"),
];
exports.updateTaskValidator = [
  param("id")
    .notEmpty()
    .withMessage("Task ID is required")
    .isMongoId()
    .withMessage("Invalid Task ID"),

  body("title")
    .optional()
    .notEmpty()
    .withMessage("Task title cannot be empty"),

  body("description")
    .optional(),

  body("project")
    .optional()
    .isMongoId()
    .withMessage("Invalid Project ID"),

  body("assignedTo")
    .optional()
    .isMongoId()
    .withMessage("Invalid User ID"),

  body("status")
    .optional()
    .isIn(["todo", "in_progress", "done"])
    .withMessage("Status must be one of: todo, in_progress, done"),

  body("priority")
    .optional()
    .isIn(["low", "medium", "high"])
    .withMessage("Priority must be one of: low, medium, high"),

  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Due date must be in ISO 8601 format: YYYY-MM-DD"),

  body("tags")
    .optional()
    .isArray()
    .withMessage("Tags must be an array of strings"),
];
exports.addCommentValidator = [
  param("id")
    .notEmpty()
    .withMessage("Task ID is required")
    .isMongoId()
    .withMessage("Invalid Task ID"),

  body("comment")
    .notEmpty()
    .withMessage("Comment cannot be empty")
    .isLength({ min: 2, max: 500 })
    .withMessage("Comment must be between 2 and 500 characters"),
];
exports.getTaskCommentsValidator = [
  param("id")
    .notEmpty()
    .withMessage("Task ID is required")
    .isMongoId()
    .withMessage("Invalid Task ID format"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive number"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];