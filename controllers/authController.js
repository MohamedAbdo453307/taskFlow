const User = require("../models/User");
const asyncHandler = require("express-async-handler");
const CustomError = require("../utils/customError");
const { generateToken, extractToken, verifyToken } = require("../config/auth");
const { sendEmail } = require("../utils/sendEmail");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

// ----------------------- SIGNUP -----------------------
exports.signup = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  const token = generateToken({ id: user._id });
  res.status(201).json({
    message: "User created successfully",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// ----------------------- LOGIN -----------------------
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(new CustomError("Incorrect email or password", 401));
  }

  const token = generateToken({ id: user._id });
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// ----------------------- FORGOT PASSWORD -----------------------
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  const responseMsg = {
    message: "If this email exists, a reset link has been sent.",
  };
  if (!user) return res.status(200).json(responseMsg);

  const resetToken = user.generateResetToken();
  await user.save();

  const resetURL = `${req.protocol}://${req.get("host")}/api/auth/resetPassword/${resetToken}`;
  const message = `Forgot your password? Reset it here: ${resetURL}\nIf you didn't request, ignore this.`;

  try {
    await sendEmail({
      email: user.email,
      subject: "Password Reset",
      message,
    });
    res.status(200).json(responseMsg);
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();
    return next(new CustomError("Email could not be sent", 500));
  }
});

// ----------------------- RESET PASSWORD -----------------------
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) {
    return next(new CustomError("Token is invalid or expired", 400));
  }

  user.password = req.body.password;
  user.passwordChangedAt = Date.now();
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  const token = generateToken({ id: user._id });
  res.status(200).json({
    message: "Password reset successfully",
    token,
  });
});
