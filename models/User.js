const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      select:false,
    },
    passwordResetToken: String,
    passwordResetExpires: Date,
    passwordChangedAt: Date,
    otp: String,
    otpExpires: Date,
    avatar: {
      type: String,
    },
    role: {
      type: String,
      enum: ["member", "admin","owner"],
      default: "member",
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);
userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});
userSchema.methods.generateResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex");
  const hashedResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.passwordResetToken = hashedResetToken;
  this.passwordResetExpires = Date.now() + 10 * 1000 * 60;
  return resetToken;
};
userSchema.methods.generateOtp = function () {
  const otp = crypto.randomInt(100000, 900000).toString();
  const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");
  this.otp = hashedOtp;
  this.otpExpires = Date.now() + 10 * 1000 * 60;
  return otp;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
