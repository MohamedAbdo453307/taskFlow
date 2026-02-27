const { check,param ,body } = require("express-validator");

exports.createProjectValidator = [
  check("name")
    .trim()
    .notEmpty()
    .withMessage("Project name is required")
    .isLength({ min: 3 })
    .withMessage("Project name must be at least 3 characters")
    .isLength({ max: 100 })
    .withMessage("Project name must not exceed 100 characters"),

  check("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Description must not exceed 1000 characters"),

  check("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be in ISO 8601 format: YYYY-MM-DD"),

  check("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be in ISO 8601 format: YYYY-MM-DD")
    .custom((value, { req }) => {
      if (req.body.startDate && value < req.body.startDate) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),
];
exports.getProjectByIdValidator = [
  param("id")
    .notEmpty()
    .withMessage("Project ID is required")
    .isMongoId()
    .withMessage("Invalid Project ID format"),
];

exports.updateProjectValidator = [
  param("id")
    .notEmpty()
    .withMessage("Project ID is required")
    .isMongoId()
    .withMessage("Invalid Project ID format"),

  body("name")
    .optional()
    .isLength({ min: 3 })
    .withMessage("Project name must be at least 3 characters"),

  body("description")
    .optional()
    .isLength({ min: 5 })
    .withMessage("Description must be at least 5 characters"),

  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be in ISO 8601 format (YYYY-MM-DD)"),

  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be in ISO 8601 format (YYYY-MM-DD)"),
];
exports.deleteProjectValidator = [
  param("id")
    .notEmpty()
    .withMessage("Project ID is required")
    .isMongoId()
    .withMessage("Invalid Project ID format"),
];
exports.addMemberValidator = [
  param("id")
    .notEmpty()
    .withMessage("Project ID is required")
    .isMongoId()
    .withMessage("Invalid Project ID format"),

  body("userId")
    .notEmpty()
    .withMessage("User ID is required")
    .isMongoId()
    .withMessage("Invalid User ID format"),

  body("role")
    .optional()
    .isIn(["admin", "member"])
    .withMessage("Role must be either 'admin' or 'member'"),
];
