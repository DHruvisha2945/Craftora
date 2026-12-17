
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart
} = require("../controllers/cartController");

// All cart routes require customer login
router.use(protect, authorizeRoles("customer"));

// Add product to cart
router.post("/", addToCart);

// View my cart
router.get("/", getCart);

// Update product quantity
router.patch("/:productId", updateCartQuantity);

// Remove one product
router.delete("/:productId", removeFromCart);

// Clear entire cart
router.delete("/", clearCart);

module.exports = router;
