const { check,body } = require("express-validator");
exports.updateProfileValidator = [
  check("name")
    .optional()
    .isLength({ min: 3, max: 50 })
    .withMessage("Name must be between 3 and 50 characters"),

  check("email").optional().isEmail().withMessage("Please enter a valid email"),
  body().custom((value, { req }) => {
    const allowedFields = ["name", "email"];
    const invalidFields = Object.keys(req.body).filter(
      (field) => !allowedFields.includes(field),
    );
    if (invalidFields.length > 0) {
      throw new Error(`Invalid fields: ${invalidFields.join(", ")}`);
    }
    return true;
  }),
];
