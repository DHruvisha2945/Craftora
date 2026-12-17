
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  placeOrder,
  getMyOrders,
  getOrderDetails
} = require("../controllers/orderController");

// All customer order routes require customer login
router.use(protect, authorizeRoles("customer"));

// Place a new order
router.post("/", placeOrder);

// View my order history
router.get("/my-orders", getMyOrders);

// View a single order
router.get("/:id", getOrderDetails);

module.exports = router;
