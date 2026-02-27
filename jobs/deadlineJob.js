const { createNotification } = require("../controllers/notificationController");
const Task = require("../models/Task");
const cron = require("node-cron");
const { sendEmail } = require("../utils/sendEmail");
const logger = require("../utils/logger");

const sendDailyReminders = async () => {
  const today = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  const tasks = await Task.find({
    status: { $ne: "done" },
    dueDate: { $gte: today, $lt: nextWeek },
  }).populate("assignedTo");
  await Promise.all(
    tasks.map(async (task) => {
      await createNotification({
        user: task.assignedTo._id,
        title: "Deadline Approaching",
        message: `Task "${task.title}" is due soon!`,
        type: "deadline_approaching",
        relatedTask: task._id,
      });
      try {
        await sendEmail({
          email: task.assignedTo.email,
          subject: "Task Deadline Approaching",
          message: `Reminder: The task "${task.title}" is due soon!`,
        });
        logger.info(`Email sent to ${task.assignedTo.email}`);
      } catch (err) {
        logger.error(
          `Email failed for ${task.assignedTo.email}: ${err.message}`,
        );
      }
    }),
  );
};

// كل يوم الساعة 9 صباحًا
cron.schedule("0 9 * * *", async () => {
  logger.info("Running daily reminder job...");
  await sendDailyReminders();
});
