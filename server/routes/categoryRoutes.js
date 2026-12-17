
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  createCategory,
  getCategories
} = require("../controllers/categoryController");

// Public route: View categories
router.get("/", getCategories);

// Admin-only route: Create category
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createCategory
);

module.exports = router;
