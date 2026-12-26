const multer = require("multer");
const ApiError = require("../utils/ApiError");

/**
 * File upload validation — memory storage (buffered → Cloudinary).
 * Only raster images allowed; SVG excluded for XSS safety.
 */
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 6 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME.includes(file.mimetype)) return cb(null, true);
    return cb(new ApiError(400, `Unsupported file type: ${file.mimetype}. Use JPEG, PNG or WebP.`));
  },
});

/** Single-file guard with friendly errors. */
const uploadSingle = (field = "image") => (req, res, next) => {
  upload.single(field)(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") return next(new ApiError(413, "File exceeds 5 MB limit"));
      return next(err);
    }
    return next();
  });
};

/** Multi-file guard. */
const uploadMultiple = (field = "images", max = 6) => (req, res, next) => {
  upload.array(field, max)(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") return next(new ApiError(413, "A file exceeds the 5 MB limit"));
      return next(err);
    }
    return next();
  });
};

module.exports = { upload, uploadSingle, uploadMultiple };
