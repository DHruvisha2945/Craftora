const mongoose = require("mongoose");

const ArtisanProfile = require("../models/artisanProfileModel");
const Product = require("../models/productModel");

// GET ALL PUBLIC ARTISAN SHOPS (APPROVED & PUBLISHED)
const getPublicShops = async (req, res) => {
  try {
    const shops = await ArtisanProfile.find({
      isPublished: true
    })
      .populate({
        path: "artisan",
        select: "name role artisanStatus",
        match: {
          role: "artisan",
          artisanStatus: "approved"
        }
      })
      .sort({ createdAt: 1 });

    const activeShops = shops.filter((shop) => shop.artisan !== null);

    const productCounts = await Product.aggregate([
      {
        $match: {
          isActive: true,
          artisan: { $in: activeShops.map((s) => s.artisan._id) }
        }
      },
      { $group: { _id: "$artisan", count: { $sum: 1 } } }
    ]);

    const countMap = new Map(
      productCounts.map((row) => [String(row._id), row.count])
    );

    const enrichedShops = activeShops.map((shop) => ({
      ...shop.toObject(),
      productCount: countMap.get(String(shop.artisan._id)) || 0
    }));

    return res.status(200).json({
      success: true,
      total: enrichedShops.length,
      shops: enrichedShops
    });
  } catch (error) {
    console.error("Get public shops error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch artisan shops"
    });
  }
};

// GET ONE PUBLIC SHOP (BY SHOP PROFILE ID OR ARTISAN USER ID) WITH ITS PRODUCTS
const getPublicShopDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid shop ID"
      });
    }

    const shop = await ArtisanProfile.findOne({
      isPublished: true,
      $or: [{ _id: id }, { artisan: id }]
    }).populate({
      path: "artisan",
      select: "name role artisanStatus createdAt",
      match: {
        role: "artisan",
        artisanStatus: "approved"
      }
    });

    if (!shop || !shop.artisan) {
      return res.status(404).json({
        success: false,
        message: "Shop not found or unavailable"
      });
    }

    const products = await Product.find({
      artisan: shop.artisan._id,
      isActive: true
    })
      .populate({
        path: "category",
        select: "name",
        match: { isActive: true }
      })
      .populate("artisan", "name")
      .sort({ createdAt: -1 });

    const visibleProducts = products.filter(
      (product) => product.category !== null
    );

    return res.status(200).json({
      success: true,
      shop,
      totalProducts: visibleProducts.length,
      products: visibleProducts
    });
  } catch (error) {
    console.error("Get public shop details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch shop details"
    });
  }
};

module.exports = {
  getPublicShops,
  getPublicShopDetails
};
