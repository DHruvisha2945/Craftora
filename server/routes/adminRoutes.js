
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getPendingArtisans,
  updateArtisanStatus,
  getAllProductsAdmin,
  updateProductStatus
} = require("../controllers/adminController");

// Get pending artisans
router.get(
  "/artisans/pending",
  protect,
  authorizeRoles("admin"),
  getPendingArtisans
);

// Approve or reject artisan
router.patch(
  "/artisans/:id/status",
  protect,
  authorizeRoles("admin"),
  updateArtisanStatus
);

// Get all products
router.get(
  "/products",
  protect,
  authorizeRoles("admin"),
  getAllProductsAdmin
);

// Activate or deactivate product
router.patch(
  "/products/:id/status",
  protect,
  authorizeRoles("admin"),
  updateProductStatus
);

module.exports = router;
