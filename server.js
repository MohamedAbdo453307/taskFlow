const dotenv = require("dotenv");
dotenv.config();

const dbConnection = require("./config/db");
const app = require("./app");
const logger = require("./utils/logger");
/* =========================
   Global Error Listeners
========================= */

process.on("uncaughtException", (err) => {
  logger.error(`Uncaught Exception: ${err}`);
  process.exit(1);
});

/* =========================
   Server Port
========================= */

const port = process.env.PORT || 5000;

/* =========================
   Connect to Database
========================= */

dbConnection();

/* =========================
   Jobs / Background Tasks
========================= */

require("./jobs/deadlineJob");

/* =========================
   Start Server
========================= */

const server = app.listen(port, "0.0.0.0", () => {
  logger.info(`App is running on port ${port}`);
});

/* =========================
   Unhandled Promise Rejections
========================= */

process.on("unhandledRejection", (err) => {
  logger.error(`Unhandled Rejection: ${err.name} | ${err.message}`);
  server.close(() => {
    logger.error("Shutting down server...");
    process.exit(1);
  });
});
