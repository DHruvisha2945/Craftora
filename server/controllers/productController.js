
const mongoose = require("mongoose");

const Product = require("../models/productModel");
const Category = require("../models/categoryModel");
const User = require("../models/userModel");

const {
  uploadImage,
  deleteImage
} = require("../services/imageUploadService");

// ==========================================
// HELPER: CLEANUP UPLOADED IMAGES
// ==========================================

const cleanupUploadedImages = async (uploadedImages) => {
  const results = await Promise.allSettled(
    uploadedImages.map((image) => deleteImage(image.publicId))
  );

  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Cloudinary cleanup failed:", result.reason);
    }
  });
};

// ==========================================
// HELPER: UPLOAD PRODUCT IMAGES
// ==========================================

const uploadProductImages = async (files) => {
  const uploadedImages = [];

  try {
    for (const file of files || []) {
      const image = await uploadImage(file, "craftora/products");
      uploadedImages.push(image);
    }

    return uploadedImages;
  } catch (error) {
    await cleanupUploadedImages(uploadedImages);
    throw error;
  }
};

// ==========================================
// 1. CREATE PRODUCT
// ==========================================

const createProduct = async (req, res) => {
  let uploadedImages = [];

  try {
    const { name, description, price, category, stock } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      price === undefined ||
      price === "" ||
      !category ||
      stock === undefined ||
      stock === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required product details"
      });
    }

    const productPrice = Number(price);
    const productStock = Number(stock);

    if (!Number.isFinite(productPrice) || productPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid product price"
      });
    }

    if (!Number.isInteger(productStock) || productStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    const existingCategory = await Category.findOne({
      _id: category,
      isActive: true
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: "Selected category does not exist or is inactive"
      });
    }

    uploadedImages = await uploadProductImages(req.files);

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: productPrice,
      images: uploadedImages.map((image) => image.url),
      imagePublicIds: uploadedImages.map((image) => image.publicId),
      category,
      artisan: req.user._id,
      stock: productStock
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product
    });

  } catch (error) {
    await cleanupUploadedImages(uploadedImages);

    console.error("Create product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create product"
    });
  }
};

// ==========================================
// 2. GET ALL ACTIVE PRODUCTS
// ==========================================

const getAllProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    const filter = {
      isActive: true
    };

    // Only show products belonging to approved artisans
    const approvedArtisans = await User.find({
      role: "artisan",
      artisanStatus: "approved"
    }).select("_id");

    const approvedArtisanIds = approvedArtisans.map(
      (artisan) => artisan._id
    );

    filter.artisan = {
      $in: approvedArtisanIds
    };

    // SEARCH
    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid search value"
        });
      }

      if (search.trim()) {
        const safeSearch = search.trim().replace(
          /[.*+?^${}()|[\]\\]/g,
          "\\$&"
        );

        filter.name = {
          $regex: safeSearch,
          $options: "i"
        };
      }
    }

    // CATEGORY FILTER
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID"
        });
      }

      filter.category = category;
    }

    // MINIMUM PRICE
    if (minPrice !== undefined) {
      const minimum = Number(minPrice);

      if (
        minPrice === "" ||
        !Number.isFinite(minimum) ||
        minimum < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid minimum price"
        });
      }

      filter.price = {
        ...filter.price,
        $gte: minimum
      };
    }

    // MAXIMUM PRICE
    if (maxPrice !== undefined) {
      const maximum = Number(maxPrice);

      if (
        maxPrice === "" ||
        !Number.isFinite(maximum) ||
        maximum < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid maximum price"
        });
      }

      filter.price = {
        ...filter.price,
        $lte: maximum
      };
    }

    if (
      filter.price?.$gte !== undefined &&
      filter.price?.$lte !== undefined &&
      filter.price.$gte > filter.price.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot exceed maximum price"
      });
    }

    // SORTING
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      "price-low": { price: 1 },
      "price-high": { price: -1 }
    };

    const sortOption = sortOptions[sort] || sortOptions.newest;

    // PAGINATION
    const requestedPage = Number(page);
    const requestedLimit = Number(limit);

    if (
      !Number.isInteger(requestedPage) ||
      requestedPage < 1 ||
      !Number.isInteger(requestedLimit) ||
      requestedLimit < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values"
      });
    }

    const currentPage = requestedPage;
    const currentLimit = Math.min(requestedLimit, 50);

    const skip = (currentPage - 1) * currentLimit;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .populate("artisan", "name")
        .sort(sortOption)
        .skip(skip)
        .limit(currentLimit),

      Product.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: currentPage,
      pages: Math.ceil(total / currentLimit),
      products
    });

  } catch (error) {
    console.error("Get products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products"
    });
  }
};

// ==========================================
// 3. GET ARTISAN'S OWN PRODUCTS
// ==========================================

const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({
      artisan: req.user._id
    })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    console.error("Get my products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your products"
    });
  }
};

// ==========================================
// 4. UPDATE PRODUCT
// ==========================================

const updateProduct = async (req, res) => {
  let uploadedImages = [];

  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: id,
      artisan: req.user._id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or access denied"
      });
    }

    const {
      name,
      description,
      price,
      stock,
      category
    } = req.body;

    // UPDATE NAME
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty"
        });
      }

      product.name = name.trim();
    }

    // UPDATE DESCRIPTION
    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        !description.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty"
        });
      }

      product.description = description.trim();
    }

    // UPDATE PRICE
    if (price !== undefined) {
      const productPrice = Number(price);

      if (
        price === "" ||
        !Number.isFinite(productPrice) ||
        productPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price"
        });
      }

      product.price = productPrice;
    }

    // UPDATE STOCK
    if (stock !== undefined) {
      const productStock = Number(stock);

      if (
        stock === "" ||
        !Number.isInteger(productStock) ||
        productStock < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number"
        });
      }

      product.stock = productStock;
    }

    // UPDATE CATEGORY
    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID"
        });
      }

      const existingCategory = await Category.findOne({
        _id: category,
        isActive: true
      });

      if (!existingCategory) {
        return res.status(404).json({
          success: false,
          message: "Selected category does not exist or is inactive"
        });
      }

      product.category = category;
    }

    // UPLOAD NEW IMAGES
    uploadedImages = await uploadProductImages(req.files);

    if (uploadedImages.length > 0) {
      product.images.push(
        ...uploadedImages.map((image) => image.url)
      );

      product.imagePublicIds.push(
        ...uploadedImages.map((image) => image.publicId)
      );
    }

    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product
    });

  } catch (error) {
    await cleanupUploadedImages(uploadedImages);

    console.error("Update product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update product"
    });
  }
};

// ==========================================
// 5. DELETE PRODUCT
// ==========================================

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: id,
      artisan: req.user._id
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or access denied"
      });
    }

    const publicIds = product.imagePublicIds || [];

    await Product.findByIdAndDelete(id);

    const cleanupResults = await Promise.allSettled(
      publicIds.map((publicId) => deleteImage(publicId))
    );

    cleanupResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Cloudinary image deletion failed:",
          result.reason
        );
      }
    });

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    console.error("Delete product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product"
    });
  }
};

// ==========================================
// 6. GET SINGLE PRODUCT DETAILS
// ==========================================

const getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findOne({
      _id: id,
      isActive: true
    })
      .populate("category", "name description")
      .populate("artisan", "name role artisanStatus");

    if (
      !product ||
      !product.artisan ||
      product.artisan.role !== "artisan" ||
      product.artisan.artisanStatus !== "approved"
    ) {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable"
      });
    }

    return res.status(200).json({
      success: true,
      product
    });

  } catch (error) {
    console.error("Get product details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details"
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  createProduct,
  getAllProducts,
  getMyProducts,
  updateProduct,
  deleteProduct,
  getProductDetails
};
