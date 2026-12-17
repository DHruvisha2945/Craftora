
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const {
  requireApprovedArtisan
} = require("../middleware/artisanMiddleware");

const {
  getMyProfile,
  updateMyProfile
} = require("../controllers/userController");

// View my profile
router.get("/profile", protect, getMyProfile);

// Update my profile
router.patch("/profile", protect, updateMyProfile);

// Artisan access test
router.get(
  "/artisan-test",
  protect,
  authorizeRoles("artisan"),
  (req, res) => {
    res.json({
      success: true,
      message: "Artisan access granted!"
    });
  }
);

// Admin access test
router.get(
  "/admin-test",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access granted!"
    });
  }
);

// Approved artisan access test
router.get(
  "/approved-artisan-test",
  protect,
  requireApprovedArtisan,
  (req, res) => {
    res.json({
      success: true,
      message: "Approved artisan access granted!"
    });
  }
);

module.exports = router;
