
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

// ==========================================
// 1. UPLOAD IMAGE TO CLOUDINARY
// ==========================================

const uploadImage = (file, folder = "craftora") => {
  return new Promise((resolve, reject) => {
    if (!file || !file.buffer) {
      return reject(new Error("Please select an image"));
    }

    if (!file.mimetype || !file.mimetype.startsWith("image/")) {
      return reject(new Error("Only image files are allowed"));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result || !result.secure_url || !result.public_id) {
          return reject(new Error("Image upload failed"));
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
};

// ==========================================
// 2. DELETE IMAGE FROM CLOUDINARY
// ==========================================

const deleteImage = async (publicId) => {
  if (!publicId) {
    return null;
  }

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image"
  });
};

// ==========================================
// EXPORT SERVICES
// ==========================================

module.exports = {
  uploadImage,
  deleteImage
};
