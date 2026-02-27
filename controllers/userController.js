const User = require("../models/User");
const fs = require("fs");
const asyncHandler = require("express-async-handler");
const CustomError = require("../utils/customError");
const path = require("path");
exports.getProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  res.status(200).json({
    status: "success",
    message: "User profile fetched successfully ✅",
    user,
  });
});
exports.updateProfile = asyncHandler(async (req, res, next) => {
  if (req.body._id && req.body._id !== req.user._id.toString()) {
    return next(
      new CustomError("You can't update another user's profile ❌", 403),
    );
  }
  const user = await User.findByIdAndUpdate(req.user._id, req.body, {
    new: true,
    runValidators: true,
  }).select("-password");

  res.status(200).json({
    status: "success",
    message: "User profile updated successfully ✅",
    user,
  });
});
exports.searchUsers = asyncHandler(async (req, res, next) => {
  let query = req.query.q;
  if (!query) {
    return next(new CustomError("Search query is required", 400));
  }
  query = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const users = await User.find({
    name: { $regex: query, $options: "i" },
    _id: { $ne: req.user._id },
  })
    .select("name email avatar")
    .limit(10);

  res.status(200).json({
    status: "success",
    results: users.length,
    data: users,
  });
});
exports.uploadAvatar = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new CustomError("Please upload an image", 400));
  }
  console.log(req.file);
  if (req.user.avatar) {
    const oldPath = path.join(__dirname, "..", req.user.avatar);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    {
      avatar: `/uploads/avatars/${req.file.filename}`,
    },
    { new: true },
  ).select("-password");
  res.status(200).json({
    status: "success",
    message: "Avatar uploaded successfully ✅",
    data: updatedUser,
  });
});
