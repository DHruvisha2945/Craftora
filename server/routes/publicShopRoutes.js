
const express = require("express");
const router = express.Router();

const {
  getPublicShops,
  getPublicShopDetails
} = require("../controllers/publicShopController");

// Public: View all published shops
router.get("/", getPublicShops);

// Public: View one shop and its products
router.get("/:id", getPublicShopDetails);

module.exports = router;