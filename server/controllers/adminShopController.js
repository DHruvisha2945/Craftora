
const mongoose = require("mongoose");
const ArtisanProfile = require("../models/artisanProfileModel");

// ADMIN: VIEW ALL SHOP PROFILES
const getAllShopProfiles = async (req, res) => {
  try {
    const profiles = await ArtisanProfile.find()
      .populate("artisan", "name email role artisanStatus")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: profiles.length,
      profiles
    });

  } catch (error) {
    console.error("Get all shop profiles error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch shop profiles"
    });
  }
};


// ADMIN: PUBLISH OR UNPUBLISH A SHOP
const updateShopVisibility = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body;

    // Validate shop profile ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shop profile ID"
      });
    }

    // Validate visibility value
    if (typeof isPublished !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false"
      });
    }

    // Find shop profile and artisan
    const profile = await ArtisanProfile.findById(id)
      .populate("artisan", "name email role artisanStatus");

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Shop profile not found"
      });
    }

    // Only approved artisans can publish shops
    if (
      isPublished &&
      (
        !profile.artisan ||
        profile.artisan.role !== "artisan" ||
        profile.artisan.artisanStatus !== "approved"
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Only approved artisans can publish their shops"
      });
    }

    // Update shop visibility
    profile.isPublished = isPublished;

    await profile.save();

    res.status(200).json({
      success: true,
      message: isPublished
        ? "Shop published successfully"
        : "Shop unpublished successfully",
      profile
    });

  } catch (error) {
    console.error("Update shop visibility error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update shop visibility"
    });
  }
};


module.exports = {
  getAllShopProfiles,
  updateShopVisibility
};
