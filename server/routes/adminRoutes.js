const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getAdminOverview,
  getAllCustomersAdmin,
  getAllArtisansAdmin,
  getPendingArtisans,
  updateArtisanStatus,
  getAllProductsAdmin,
  updateProductStatus,
  getAuditLogsAdmin
} = require("../controllers/adminController");

router.use(protect, authorizeRoles("admin"));

router.get("/overview", getAdminOverview);
router.get("/customers", getAllCustomersAdmin);
router.get("/artisans", getAllArtisansAdmin);
router.get("/artisans/pending", getPendingArtisans);
router.patch("/artisans/:id/status", updateArtisanStatus);
router.get("/products", getAllProductsAdmin);
router.patch("/products/:id/status", updateProductStatus);
router.get("/audit-logs", getAuditLogsAdmin);

module.exports = router;
