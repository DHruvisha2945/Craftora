
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { requireApprovedArtisan } = require("../middleware/artisanMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  createProduct,
  getAllProducts,
  getMyProducts,
  updateProduct,
  deleteProduct,
  getProductDetails
} = require("../controllers/productController");

// PUBLIC ROUTES
router.get("/", getAllProducts);

// ARTISAN ROUTES
router.get(
  "/my-products",
  protect,
  requireApprovedArtisan,
  getMyProducts
);

router.post(
  "/",
  protect,
  requireApprovedArtisan,
  upload.array("images", 5),
  createProduct
);

router.patch(
  "/:id",
  protect,
  requireApprovedArtisan,
  upload.array("images", 5),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  requireApprovedArtisan,
  deleteProduct
);

// PRODUCT DETAILS
router.get("/:id", getProductDetails);

module.exports = router;
