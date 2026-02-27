const path = require("path");
const express = require("express");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");
const CustomError = require("./utils/customError");
const { start } = require("repl");
const logger = require("./utils/logger");
const app = express();

/* =========================
   Global Middlewares
========================= */
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(helmet());

app.use(cors({ origin: process.env.ALLOWED_ORIGINS || "*" }));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* =========================
   API Routes
========================= */
app.use((req, res, next) => {
  const Start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - Start;
    logger.info(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`,
    );
  });
  next();
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/tasks", require("./routes/tasks"));
app.use("/api/dashboard", require("./routes/dashboard"));
app.use("/api/notifications", require("./routes/notification"));

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Server is running",
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});
/* =========================
   404 Handler (Not Found)
========================= */

app.use((req, res, next) => {
  next(new CustomError(`Resource not found: ${req.originalUrl}`, 404));
});

/* =========================
   Global Error Handler
========================= */

app.use(require("./middleware/errorHandler"));

module.exports = app;
