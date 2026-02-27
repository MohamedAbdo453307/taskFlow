const express = require("express");
const { protect } = require("../middleware/auth");
const { getNotifications, deleteNotification, markNotificationAsRead } = require("../controllers/notificationController");
const router = express.Router();
router.route("/").get(protect([]), getNotifications);
router.route("/:id/read").put(protect([]), markNotificationAsRead);
router.route("/:id").delete(protect([]), deleteNotification);

module.exports = router;
