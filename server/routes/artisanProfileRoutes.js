
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  saveMyShopProfile,
  getMyShopProfile
} = require("../controllers/artisanProfileController");

// All routes require artisan login
router.use(protect, authorizeRoles("artisan"));

// Create or update my shop profile
router.put("/my-shop", saveMyShopProfile);

// View my shop profile
router.get("/my-shop", getMyShopProfile);

module.exports = router;
