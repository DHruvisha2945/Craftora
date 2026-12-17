
const ArtisanProfile = require("../models/artisanProfileModel");

// CREATE OR UPDATE MY SHOP PROFILE
const saveMyShopProfile = async (req, res) => {
  try {
    // Verify approved artisan
    if (
      req.user.role !== "artisan" ||
      req.user.artisanStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only approved artisans can manage shop profiles"
      });
    }

    const {
      shopName,
      description,
      profileImage,
      bannerImage,
      phone,
      email,
      city,
      state,
      country,
      specialties
    } = req.body;

    if (
      typeof shopName !== "string" ||
      !shopName.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Shop name and description are required"
      });
    }

    if (
      specialties !== undefined &&
      (!Array.isArray(specialties) ||
        !specialties.every(item => typeof item === "string"))
    ) {
      return res.status(400).json({
        success: false,
        message: "Specialties must be an array of strings"
      });
    }

    if (
      email !== undefined &&
      typeof email !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid email"
      });
    }

    const profileData = {
      shopName: shopName.trim(),
      description: description.trim()
    };

    const optionalFields = {
      profileImage,
      bannerImage,
      phone,
      email,
      city,
      state,
      country,
      specialties
    };

    Object.entries(optionalFields).forEach(([key, value]) => {
      if (value !== undefined) {
        profileData[key] =
          key === "email" && typeof value === "string"
            ? value.trim().toLowerCase()
            : value;
      }
    });

    const profile = await ArtisanProfile.findOneAndUpdate(
      { artisan: req.user._id },
      {
        $set: profileData,
        $setOnInsert: { artisan: req.user._id }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: "Shop profile saved successfully",
      profile
    });

  } catch (error) {
    console.error("Save shop profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save shop profile"
    });
  }
};


// GET MY SHOP PROFILE
const getMyShopProfile = async (req, res) => {
  try {
    if (
      req.user.role !== "artisan" ||
      req.user.artisanStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only approved artisans can access this profile"
      });
    }

    const profile = await ArtisanProfile.findOne({
      artisan: req.user._id
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Shop profile not found. Please create one."
      });
    }

    return res.status(200).json({
      success: true,
      profile
    });

  } catch (error) {
    console.error("Get shop profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch shop profile"
    });
  }
};


module.exports = {
  saveMyShopProfile,
  getMyShopProfile
};
