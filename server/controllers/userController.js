const bcrypt = require("bcryptjs");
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
      message: "Unable to fetch profile"
    });
  }
};

// 2. UPDATE MY PROFILE
const updateMyProfile = async (req, res) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid name (at least 2 characters)"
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
      message: "Unable to update profile"
    });
  }
};

// 3. CHANGE PASSWORD
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      typeof newPassword !== "string" ||
      newPassword.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and a new password (min 6 characters) are required"
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const matches = await bcrypt.compare(currentPassword, user.password);
    if (!matches) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully"
    });
  } catch (error) {
    console.error("Change password error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update password"
    });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  changePassword
};
