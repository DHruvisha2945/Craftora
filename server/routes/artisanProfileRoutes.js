const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { requireApprovedArtisan } = require("../middleware/artisanMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  saveMyShopProfile,
  getMyShopProfile
} = require("../controllers/artisanProfileController");

router.use(protect, requireApprovedArtisan);

router.put("/my-shop", upload.single("profileImage"), saveMyShopProfile);
router.get("/my-shop", getMyShopProfile);

module.exports = router;
