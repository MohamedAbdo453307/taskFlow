const mongoose = require("mongoose");
const logger = require("../utils/logger");
const dbConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info("DB Connected");
  } catch (error) {
    logger.error(`DB Error: ${error.message}`);
    process.exit(1);
  }
};
module.exports = dbConnection;
