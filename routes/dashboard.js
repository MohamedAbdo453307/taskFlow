const express = require("express");
const { protect } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { getDashboardStats, getUpcomingTasks, getOverdueTasks } = require("../controllers/dashboardController");
const router = express.Router();
router.route("/stats").get(protect([]),getDashboardStats)
router.route("/upcoming").get(protect([]),getUpcomingTasks);
router.route("/overdue").get(protect([]),getOverdueTasks);
module.exports = router;
