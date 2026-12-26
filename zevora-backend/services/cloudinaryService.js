const { v2: cloudinary } = require("cloudinary");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");

/**
 * Cloudinary wrapper. Uploads come from multer memory buffers.
 * Never trust client-supplied URLs — files are re-uploaded server-side.
 */
const isConfigured = () => Boolean(config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret);

if (isConfigured()) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
}

const uploadBuffer = (buffer, { folder = "zevora/uploads", resourceType = "image" } = {}) =>
  new Promise((resolve, reject) => {
    if (!isConfigured()) return reject(new ApiError(503, "Cloudinary is not configured"));
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType, unique_filename: true },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
    return undefined;
  });

const deleteImage = async (publicId) => {
  if (!isConfigured() || !publicId) return null;
  return cloudinary.uploader.destroy(publicId, { resource_type: "image" });
};

/** Extract public_id from a Cloudinary URL. */
const publicIdFromUrl = (url = "") => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.(?:jpg|jpeg|png|webp)$/i);
  return match ? match[1] : null;
};

module.exports = { uploadBuffer, deleteImage, publicIdFromUrl, isConfigured };
