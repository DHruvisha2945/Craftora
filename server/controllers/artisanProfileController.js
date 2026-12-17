const ArtisanProfile = require("../models/artisanProfileModel");
const { uploadImage } = require("../services/imageUploadService");

// CREATE OR UPDATE MY SHOP PROFILE
const saveMyShopProfile = async (req, res) => {
  try {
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
      tagline,
      description,
      story,
      profileImage,
      bannerImage,
      phone,
      email,
      city,
      state,
      country,
      specialties,
      isPublished
    } = req.body;

    if (
      typeof shopName !== "string" ||
      !shopName.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Shop name and introduction are required"
      });
    }

    let parsedSpecialties = specialties;
    if (typeof specialties === "string") {
      parsedSpecialties = specialties
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (
      parsedSpecialties !== undefined &&
      (!Array.isArray(parsedSpecialties) ||
        !parsedSpecialties.every((item) => typeof item === "string"))
    ) {
      return res.status(400).json({
        success: false,
        message: "Specialties must be a list of craft areas"
      });
    }

    const profileData = {
      shopName: shopName.trim(),
      description: description.trim()
    };

    if (typeof tagline === "string") profileData.tagline = tagline.trim();
    if (typeof story === "string") profileData.story = story.trim();

    if (req.file) {
      const uploaded = await uploadImage(req.file, "craftora/artisans");
      profileData.profileImage = uploaded.url;
    } else if (typeof profileImage === "string" && profileImage.trim()) {
      profileData.profileImage = profileImage.trim();
    }

    if (typeof bannerImage === "string" && bannerImage.trim()) {
      profileData.bannerImage = bannerImage.trim();
    }

    const optionalFields = {
      phone,
      email,
      city,
      state,
      country
    };

    Object.entries(optionalFields).forEach(([key, value]) => {
      if (typeof value === "string") {
        profileData[key] =
          key === "email" ? value.trim().toLowerCase() : value.trim();
      }
    });

    if (parsedSpecialties !== undefined) {
      profileData.specialties = parsedSpecialties;
    }

    if (isPublished !== undefined) {
      profileData.isPublished = isPublished === true || isPublished === "true";
    } else {
      // Auto-publish shop when an approved artisan saves their studio profile
      profileData.isPublished = true;
    }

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
      return res.status(200).json({
        success: true,
        profile: null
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
