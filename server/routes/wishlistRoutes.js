
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist
} = require("../controllers/wishlistController");

// All wishlist routes require customer login
router.use(protect, authorizeRoles("customer"));

// Add product to wishlist
router.post("/", addToWishlist);

// View my wishlist
router.get("/", getWishlist);

// Remove product from wishlist
router.delete("/:productId", removeFromWishlist);

module.exports = router;
