const { extractToken, verifyToken } = require("../config/auth");
const User = require("../models/User");
const CustomError = require("../utils/customError");
const rateLimit = require("express-rate-limit");
exports.protect =
  (roles = []) =>
  async (req, res, next) => {
    try {
      const token = extractToken(req);
      if (!token) {
        return next(new CustomError("Authentication token is missing", 401));
      }
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new CustomError("User not found or the request is invalid. Please check your details.", 401));
      }
      if (roles.length && !roles.includes(user.role)) {
        return next(
          new CustomError("You are not authorized to access this route", 403),
        );
      }
      req.user = user;
      next();
    } catch (error) {
      const msg =
        error.name === "TokenExpiredError"
          ? "Authentication token has expired"
          : "Invalid authentication token";
      return next(new CustomError(msg, 401));
    }
  };
exports.forgotPasswordLimiter = rateLimit({
  windowMs: 5 * 1000 * 60,
  max: 3,
  message: {
    status: "Fail",
    msg: "Too many password reset attempts. Please try again later.",
  },
});
