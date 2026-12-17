const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const {
  requireApprovedArtisan
} = require("../middleware/artisanMiddleware");

const {
  getMyProfile,
  updateMyProfile,
  changePassword
} = require("../controllers/userController");

router.get("/profile", protect, getMyProfile);
router.patch("/profile", protect, updateMyProfile);
router.put("/profile", protect, updateMyProfile);
router.patch("/change-password", protect, changePassword);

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
