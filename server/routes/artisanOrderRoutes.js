
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {
  requireApprovedArtisan
} = require("../middleware/artisanMiddleware");

const {
  getMyArtisanOrders,
  getArtisanOrderDetails,
  updateArtisanOrderStatus
} = require("../controllers/artisanOrderController");

// All routes require an approved artisan
router.use(protect, requireApprovedArtisan);

// View all orders assigned to this artisan
router.get("/my-orders", getMyArtisanOrders);

// View one order
router.get("/:id", getArtisanOrderDetails);

// Update order status
router.patch("/:id/status", updateArtisanOrderStatus);

module.exports = router;
