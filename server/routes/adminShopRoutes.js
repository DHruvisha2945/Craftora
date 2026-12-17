
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getAllShopProfiles,
  updateShopVisibility
} = require("../controllers/adminShopController");

// All routes require admin login
router.use(protect, authorizeRoles("admin"));

// View all artisan shops
router.get("/shops", getAllShopProfiles);

// Publish or unpublish a shop
router.patch("/shops/:id/publish", updateShopVisibility);

module.exports = router;
