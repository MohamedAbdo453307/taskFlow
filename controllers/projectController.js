const User = require("../models/User");
const mongoose = require("mongoose");
const Project = require("../models/Project");
const asyncHandler = require("express-async-handler");
const CustomError = require("../utils/customError");
const PDFGenerator = require("../utils/pdfGenerator");
const QRGenerator = require("../utils/qrGenerator");
exports.createProject = asyncHandler(async (req, res, next) => {
  const { name, description, startDate, endDate } = req.body;
  const project = await Project.create({
    name,
    description,
    startDate,
    endDate,
    owner: req.user._id,
    members: [{ user: req.user._id, role: "admin" }],
  });
  res.status(201).json({
    status: "success",
    message: "Project created successfully ✅",
    data: project,
  });
});
exports.getAllProjects = asyncHandler(async (req, res, next) => {
  const limit = Number(req.query.limit) || 5;
  const page = Number(req.query.page) || 1;
  const skip = (page - 1) * limit;

  const totalProjects = await Project.countDocuments({
    "members.user": req.user._id,
  });

  const projects = await Project.find({ "members.user": req.user._id })
    .populate("members.user", "name")
    .populate("owner", "name email")
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  if (req.query?.download === "pdf") {
    const pdf = new PDFGenerator({
      type: "stream",
      res,
      fileName: `report.pdf`,
      baseUrl: `${req.protocol}://${req.get("host")}`,
    });

    for (const project of projects) {
      await pdf.addProjectSummary(project);
      pdf.addText("\n\n");
    }

    return pdf.end();
  }

  res.status(200).json({
    status: "success",
    message: "Projects fetched successfully ✅",
    results: projects.length,
    page: page,
    totalPages: Math.ceil(totalProjects / limit),
    data: projects,
  });
});
exports.getProjectById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findOne({
    _id: id,
    "members.user": req.user._id,
  })
    .populate("members.user", "name email")
    .populate("owner", "name email");

  if (!project) {
    return res.status(404).json({
      status: "fail",
      message: "Project not found or you don't have access ❌",
    });
  }

  res.status(200).json({
    status: "success",
    message: "Project fetched successfully ✅",
    data: project,
  });
});
exports.updateProject = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const project = await Project.findOneAndUpdate(
    {
      _id: id,
      $or: [
        { owner: req.user._id },
        {
          members: {
            $elemMatch: {
              user: req.user._id,
              role: "owner",
            },
          },
        },
      ],
    },
    req.body,
    {
      new: true,
      runValidators: true,
    },
  );

  if (!project) {
    return res.status(404).json({
      status: "fail",
      message: "Project not found or you don't have access ❌",
    });
  }

  res.status(200).json({
    status: "success",
    message: "Project updated successfully ✅",
    data: project,
  });
});
exports.deleteProject = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const project = await Project.findOneAndDelete({
    _id: id,
    $or: [
      { owner: req.user._id },
      {
        members: {
          $elemMatch: {
            user: req.user._id,
            role: "admin",
          },
        },
      },
    ],
  });

  if (!project) {
    return res.status(404).json({
      status: "fail",
      message: "Project not found or you don't have access ❌",
    });
  }

  res.status(204).send();
});
exports.addMember = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { userId, role = "member" } = req.body;
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: req.user._id },
        { members: { $elemMatch: { user: req.user._id, role: "admin" } } },
      ],
    }).session(session);

    if (!project) {
      return next(
        new CustomError("Project not found or you don't have access ❌", 404),
      );
    }
    const user = await User.findById(userId).session(session);
    if (!user) {
      return next(new CustomError("User not found in the system ❌", 404));
    }
    const exists = project.members.some(
      (member) => member.user.toString() === userId,
    );

    if (exists) {
      return next(
        new CustomError("User is already a member of this project ❌", 400),
      );
    }

    project.members.push({ user: userId, role });
    await project.save({ session });

    res.status(200).json({
      status: "success",
      message: "Member added successfully ✅",
      data: project,
    });
  } catch (error) {
    session.abortTransaction();
    session.endSession();
    next(error);
  }
});
exports.removeMember = asyncHandler(async (req, res, next) => {
  const { id, userId } = req.params;
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const project = await Project.findOne({
      _id: id,
      $or: [
        { owner: req.user._id },
        {
          members: {
            $elemMatch: {
              user: req.user._id,
              role: "admin",
            },
          },
        },
      ],
    }).session(session);
    if (!project) {
      return next(
        new CustomError("Project not found or you don't have access ❌", 404),
      );
    }
    const user = await User.findById(userId).session(session);
    if (!user) {
      return next(new CustomError("User not found in the system ❌", 404));
    }
    const memberIndex = project.members.findIndex(
      (member) => member.user.toString() === userId,
    );

    if (memberIndex == -1) {
      return next(
        new CustomError("User is not a member of this project ❌", 404),
      );
    }
    project.members.splice(memberIndex, 1);
    await project.save({ session });
    res.status(200).json({
      status: "success",
      message: "Member removed successfully ✅",
      data: project,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
});
exports.generateProjectReport = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findOne({
    _id: id,
    "members.user": req.user._id,
  })
    .populate("members.user", "name email")
    .populate("owner", "name email");

  if (!project) {
    return res.status(404).json({
      status: "fail",
      message: "Project not found or you don't have access ❌",
    });
  }

  const pdf = new PDFGenerator({
    fileName: "M.pdf",
    res,
    type: "stream",
  });
  pdf.addHeader("TaskFlow - Project Report");
  pdf.addTitle(project.name);
  pdf.addText(`Description: ${project.description || "N/A"}`);
  pdf.addText(`Owner: ${project.owner.name}`);
  pdf.addText(`Start Date: ${project.startDate?.toDateString() || "N/A"}`);
  pdf.addText(`End Date: ${project.endDate?.toDateString() || "N/A"}`);
  pdf.addText(`Total Members: ${project.members.length}`);
  pdf.addText("\n\n");
  pdf.addText("Scan the QR code to open the project", {
    align: "center",
  });
  const qrcode = await QRGenerator.generateToDataURL(
    `http://192.168.1.7:5000/api/projects/${project._id}`,
  );
  pdf.addImage(qrcode);
  pdf.end();
});
exports.generateProjectQR = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const project = await Project.findOne({
    _id: id,
    "members.user": req.user._id,
  })
    .populate("members.user", "name email")
    .populate("owner", "name email");

  if (!project) {
    return res.status(404).json({
      status: "fail",
      message: "Project not found or you don't have access ❌",
    });
  }
  const qrData = `http://192.168.1.7:5000/api/projects/${project._id}`;
  const qrcode = await QRGenerator.generateToBuffer(qrData);
  res.setHeader("Content-Type", "image/png");
  return res.send(qrcode);
});
