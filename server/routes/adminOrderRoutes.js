const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
  updatePaymentStatusAdmin,
  updateOrderStatusAdmin
} = require("../controllers/adminOrderController");

router.use(protect, authorizeRoles("admin"));

router.get("/", getAllOrdersAdmin);
router.patch("/:id/payment", updatePaymentStatusAdmin);
router.patch("/:id/status", updateOrderStatusAdmin);
router.get("/:id", getOrderDetailsAdmin);

module.exports = router;
