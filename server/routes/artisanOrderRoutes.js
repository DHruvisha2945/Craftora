const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const {
  requireApprovedArtisan
} = require("../middleware/artisanMiddleware");

const {
  getArtisanDashboardStats,
  getMyArtisanOrders,
  getArtisanOrderDetails,
  updateArtisanOrderStatus
} = require("../controllers/artisanOrderController");

router.use(protect, requireApprovedArtisan);

router.get("/stats", getArtisanDashboardStats);
router.get("/my-orders", getMyArtisanOrders);
router.get("/:id", getArtisanOrderDetails);
router.patch("/:id/status", updateArtisanOrderStatus);

module.exports = router;
