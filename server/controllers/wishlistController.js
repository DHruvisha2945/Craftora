const mongoose = require("mongoose");
const Wishlist = require("../models/wishlistModel");
const Product = require("../models/productModel");
const User = require("../models/userModel");

const populateWishlistQuery = (query) =>
  query.populate({
    path: "products",
    select: "name shortDescription price images stock isActive category artisan collectionTags",
    populate: [
      { path: "category", select: "name" },
      { path: "artisan", select: "name" }
    ]
  });

// ADD PRODUCT TO WISHLIST
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable"
      });
    }

    const artisan = await User.findOne({
      _id: product.artisan,
      role: "artisan",
      artisanStatus: "approved"
    });

    if (!artisan) {
      return res.status(404).json({
        success: false,
        message: "Product is currently unavailable"
      });
    }

    const wishlist = await populateWishlistQuery(
      Wishlist.findOneAndUpdate(
        { customer: req.user._id },
        {
          $addToSet: { products: productId },
          $setOnInsert: { customer: req.user._id }
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
          runValidators: true
        }
      )
    );

    const activeProducts = (wishlist?.products || []).filter(
      (p) => p && p.isActive
    );

    return res.status(200).json({
      success: true,
      message: "Product added to wishlist",
      wishlist: {
        customer: req.user._id,
        products: activeProducts
      }
    });
  } catch (error) {
    console.error("Add wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to add product to wishlist"
    });
  }
};

// GET CUSTOMER WISHLIST
const getWishlist = async (req, res) => {
  try {
    const wishlist = await populateWishlistQuery(
      Wishlist.findOne({ customer: req.user._id })
    );

    const products = wishlist
      ? wishlist.products.filter((product) => product && product.isActive)
      : [];

    return res.status(200).json({
      success: true,
      total: products.length,
      wishlist: {
        customer: req.user._id,
        products
      }
    });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch wishlist"
    });
  }
};

// REMOVE PRODUCT FROM WISHLIST
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const wishlist = await populateWishlistQuery(
      Wishlist.findOneAndUpdate(
        { customer: req.user._id },
        { $pull: { products: productId } },
        { new: true }
      )
    );

    if (!wishlist) {
      return res.status(200).json({
        success: true,
        message: "Wishlist updated",
        wishlist: { customer: req.user._id, products: [] }
      });
    }

    const activeProducts = wishlist.products.filter((p) => p && p.isActive);

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
      wishlist: {
        customer: req.user._id,
        products: activeProducts
      }
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove product from wishlist"
    });
  }
};

// SYNC GUEST WISHLIST INTO DB
const syncWishlist = async (req, res) => {
  try {
    const { productIds = [] } = req.body;
    const validIds = (Array.isArray(productIds) ? productIds : []).filter((id) =>
      mongoose.isValidObjectId(id)
    );

    if (validIds.length > 0) {
      const existingActive = await Product.find({
        _id: { $in: validIds },
        isActive: true
      }).select("_id");

      await Wishlist.findOneAndUpdate(
        { customer: req.user._id },
        {
          $addToSet: { products: { $each: existingActive.map((p) => p._id) } },
          $setOnInsert: { customer: req.user._id }
        },
        { upsert: true, setDefaultsOnInsert: true }
      );
    }

    const wishlist = await populateWishlistQuery(
      Wishlist.findOne({ customer: req.user._id })
    );

    const products = wishlist
      ? wishlist.products.filter((p) => p && p.isActive)
      : [];

    return res.status(200).json({
      success: true,
      wishlist: {
        customer: req.user._id,
        products
      }
    });
  } catch (error) {
    console.error("Sync wishlist error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to sync wishlist"
    });
  }
};

module.exports = {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  syncWishlist
};
