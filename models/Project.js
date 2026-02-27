const mongoose = require("mongoose");
const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: String,
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        role: {
          type: String,
          enum: ["admin", "member","owner"],
          default: "member",
          required: true,
        },
      },
    ],
    status: {
      type: String,
      enum: ["active", "archived", "completed"],
      default: "active",
    },
    startDate: Date,
    endDate: Date,
  },
  { timestamps: true },
);
projectSchema.index({ owner: 1 });
projectSchema.index({ "members.user": 1 });
const Project = mongoose.model("Project", projectSchema);
module.exports = Project;