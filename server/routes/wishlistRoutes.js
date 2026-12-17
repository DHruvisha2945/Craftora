const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  syncWishlist
} = require("../controllers/wishlistController");

router.use(protect, authorizeRoles("customer"));

router.post("/", addToWishlist);
router.post("/sync", syncWishlist);
router.get("/", getWishlist);
router.delete("/:productId", removeFromWishlist);

module.exports = router;
