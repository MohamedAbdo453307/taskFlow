const express = require("express");

const {
  getProfile,
  updateProfile,
  searchUsers,
  uploadAvatar,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const { updateProfileValidator } = require("../validators/userValidator");
const { validate } = require("../middleware/validate");
const upload = require("../middleware/uploads");
const createUploader = require("../middleware/uploads");
const router = express.Router();
const avatarUpload = createUploader("avatars", [
  "image/png",
  "image/jpeg",
  "image/jpg",
]);
router
  .route("/me")
  .get(protect([]), getProfile)
  .put(protect([]), updateProfileValidator, validate, updateProfile);
router
  .route("/avatar")
  .post(protect([]), avatarUpload.single("avatar"), uploadAvatar);
router.route("/search").get(protect([]), searchUsers);
module.exports = router;
