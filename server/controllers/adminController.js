
const mongoose = require("mongoose");

const User = require("../models/userModel");
const Product = require("../models/productModel");
const createNotification = require("../services/notificationService");

// 1. GET ALL PENDING ARTISANS
const getPendingArtisans = async (req, res) => {
  try {
    const artisans = await User.find({
      role: "artisan",
      artisanStatus: "pending"
    }).select("-password");

    return res.status(200).json({
      success: true,
      total: artisans.length,
      artisans
    });
  } catch (error) {
    console.error("Fetch pending artisans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch pending artisans"
    });
  }
};

// 2. APPROVE OR REJECT AN ARTISAN
const updateArtisanStatus = async (req, res) => {
  try {
    console.log("REQUEST BODY:", req.body);
    console.log("REQUEST PARAMS:", req.params);

    const { id } = req.params;

    const status = req.body?.status?.trim()?.toLowerCase();

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artisan ID"
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
        receivedBody: req.body
      });
    }

    const artisan = await User.findById(id);

    if (!artisan || artisan.role !== "artisan") {
      return res.status(404).json({
        success: false,
        message: "Artisan not found"
      });
    }

    if (artisan.artisanStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending artisan applications can be updated"
      });
    }

    artisan.artisanStatus = status;
    await artisan.save();

    const notificationMessages = {
      approved: {
        title: "Congratulations! Your artisan account is approved.",
        message:
          "Your Craftora artisan account has been approved. You can now start selling your handmade products."
      },
      rejected: {
        title: "Artisan application update",
        message:
          "Your Craftora artisan application has been rejected. Please contact the administration for more information."
      }
    };

    const notification = notificationMessages[status];

    await createNotification({
      recipient: artisan._id,
      title: notification.title,
      message: notification.message,
      type: "artisan"
    });

    return res.status(200).json({
      success: true,
      message: `Artisan ${status} successfully!`,
      artisan: {
        id: artisan._id,
        name: artisan.name,
        email: artisan.email,
        artisanStatus: artisan.artisanStatus
      }
    });
  } catch (error) {
    console.error("Artisan status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update artisan status",
      error: error.message
    });
  }
};

// 3. ADMIN: GET ALL PRODUCTS
const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name")
      .populate("artisan", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: products.length,
      products
    });
  } catch (error) {
    console.error("Fetch admin products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products",
      error: error.message
    });
  }
};

// 4. ADMIN: ACTIVATE OR DEACTIVATE PRODUCT
const updateProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    product.isActive = isActive;
    await product.save();

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Product activated successfully!"
        : "Product deactivated successfully!",
      product
    });
  } catch (error) {
    console.error("Update product status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update product status",
      error: error.message
    });
  }
};

module.exports = {
  getPendingArtisans,
  updateArtisanStatus,
  getAllProductsAdmin,
  updateProductStatus
}