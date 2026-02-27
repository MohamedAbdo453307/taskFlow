const router = require("express").Router();
const { protect } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  generateProjectReport,
  generateProjectQR,
} = require("../controllers/projectController");
const {
  createProjectValidator,
  updateProjectValidator,
  getProjectByIdValidator,
  deleteProjectValidator,
  addMemberValidator,
} = require("../validators/projectValidator");

// Example: protect(['admin','owner']) → only admin or owner can access
router
  .route("/")
  .post(protect(["admin"]), createProjectValidator, validate, createProject)
  .get(protect([]), getAllProjects);

router
  .route("/:id")
  .get(protect([]), getProjectByIdValidator, validate, getProjectById)
  .put(
    protect(["owner", "admin"]),
    updateProjectValidator,
    validate,
    updateProject,
  )
  .delete(
    protect(["owner", "admin"]),
    deleteProjectValidator,
    validate,
    deleteProject,
  );
router.route("/:id/exportAsPdf").get(protect(), generateProjectReport);
router.route("/:id/generateQRCode").get(protect(), generateProjectQR);

router
  .route("/:id/members")
  .post(protect(["owner", "admin"]), addMemberValidator, validate, addMember);

router
  .route("/:id/members/:userId")
  .delete(protect(["owner", "admin"]), removeMember);

module.exports = router;
