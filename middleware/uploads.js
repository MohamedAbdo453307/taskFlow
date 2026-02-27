const multer = require("multer");
const path = require("path");
const fs = require("fs");
const createUploader = (folderName, allowedTypes) => {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const uploadPath = path.join(__dirname, `../uploads/${folderName}`);
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
      }
      cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
      const ext = path.extname(file.originalname);
      cb(null, `${req.user._id}-${Date.now()}${ext}`);
    },
  });
  const fileFilter = (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("File type not allowed ❌"), false);
    }
  };
  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 1024 * 1024 * 10 },
  });
};

module.exports = createUploader;
