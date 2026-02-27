const express = require("express");
const {
  signup,
  login,
  forgotPassword,
  resetPassword,
  resetPasswordWithOtp,
  sendOtp,
  verifyOtp,
  forgot_password,
  reset_password,
} = require("../controllers/authController");
const {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  forgotPasswordWithOtpValidator,
} = require("../validators/authValidator");
const { validate } = require("../middleware/validate");
const { protect, forgotPasswordLimiter } = require("../middleware/auth");
const router = express.Router();
router.route("/register").post(registerValidator, validate, signup);
router.route("/login").post(loginValidator, validate, login);
router
  .route("/forgotPassword")
  .post(
    forgotPasswordLimiter,
    forgotPasswordValidator,
    validate,
    forgotPassword,
  );

router
  .route("/resetPassword/:token")
  .post(resetPasswordValidator, validate, resetPassword);

module.exports = router;
