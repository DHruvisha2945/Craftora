
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
  updatePaymentStatusAdmin
} = require("../controllers/adminOrderController");

// All routes require admin login
router.use(protect, authorizeRoles("admin"));

// View all orders
router.get("/", getAllOrdersAdmin);

// Update COD payment status
router.patch("/:id/payment", updatePaymentStatusAdmin);

// View a specific order
router.get("/:id", getOrderDetailsAdmin);

module.exports = router;
