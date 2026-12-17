
const mongoose = require("mongoose");

const ArtisanProfile = require("../models/artisanProfileModel");
const Product = require("../models/productModel");

// GET ALL PUBLIC ARTISAN SHOPS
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
      .sort({ createdAt: -1 });

    const activeShops = shops.filter(
      shop => shop.artisan !== null
    );

    return res.status(200).json({
      success: true,
      total: activeShops.length,
      shops: activeShops
    });

  } catch (error) {
    console.error("Get public shops error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch artisan shops"
    });
  }
};


// GET ONE PUBLIC SHOP WITH ITS PRODUCTS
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
      _id: id,
      isPublished: true
    }).populate({
      path: "artisan",
      select: "name role artisanStatus",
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
      .sort({ createdAt: -1 });

    // Exclude products with inactive or missing categories
    const visibleProducts = products.filter(
      product => product.category !== null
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
