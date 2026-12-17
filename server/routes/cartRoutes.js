const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  addToCart,
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  saveForLater,
  moveSavedToCart,
  removeSavedItem,
  syncCart
} = require("../controllers/cartController");

router.use(protect, authorizeRoles("customer"));

router.post("/", addToCart);
router.post("/sync", syncCart);
router.get("/", getCart);
router.patch("/:productId", updateCartQuantity);
router.delete("/:productId", removeFromCart);
router.delete("/", clearCart);

router.post("/save-for-later/:productId", saveForLater);
router.post("/move-to-cart/:productId", moveSavedToCart);
router.delete("/saved/:productId", removeSavedItem);

module.exports = router;
