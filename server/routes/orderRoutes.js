const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  placeOrder,
  getMyOrders,
  getOrderDetails,
  cancelMyOrder
} = require("../controllers/orderController");

router.use(protect, authorizeRoles("customer"));

router.post("/", placeOrder);
router.get("/my-orders", getMyOrders);
router.get("/:id", getOrderDetails);
router.patch("/:id/cancel", cancelMyOrder);

module.exports = router;
