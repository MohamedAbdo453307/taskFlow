const express = require("express");
const { protect } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const {
  createTaskValidator,
  getTaskByIdValidator,
  updateTaskValidator,
  addCommentValidator,
  getTaskCommentsValidator,
} = require("../validators/taskValidator");
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  addComment,
  getTaskComments,
  addAttachment,
} = require("../controllers/taskController");
const createUploader = require("../middleware/uploads");

const router = express.Router();

const taskUpload = createUploader("tasks", [
  "image/png",
  "image/jpeg",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

// ================= Tasks =================
router
  .route("/")
  .post(
    protect(["admin", "member"]), 
    createTaskValidator,
    validate,
    createTask,
  )
  .get(protect(["admin", "member"]), getAllTasks);

router
  .route("/:id")
  .get(protect([]), getTaskByIdValidator, validate, getTaskById)
  .put(
    protect(["admin"]), 
    updateTaskValidator,
    validate,
    updateTask,
  )
  .delete(protect(["admin"]), getTaskByIdValidator, validate, deleteTask);

// ================= Comments =================
router
  .route("/:id/comments")
  .post(protect(["admin", "member"]), addCommentValidator, validate, addComment)
  .get(protect(["admin", "member"]), getTaskCommentsValidator, validate, getTaskComments);

// ================= Attachments =================
router
  .route("/:id/attachments")
  .post(protect(["admin", "member"]), taskUpload.array("files", 10), addAttachment);

module.exports = router;