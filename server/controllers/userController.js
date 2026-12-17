
const User = require("../models/userModel");

// 1. GET MY PROFILE
const getMyProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Profile fetched successfully!",
      user: req.user
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
      error: error.message
    });
  }
};


// 2. UPDATE MY PROFILE
const updateMyProfile = async (req, res) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid name"
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: name.trim()
      },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully!",
      user
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update profile",
      error: error.message
    });
  }
};


// EXPORT CONTROLLERS
module.exports = {
  getMyProfile,
  updateMyProfile
};
