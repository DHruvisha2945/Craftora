const mongoose = require("mongoose");

const Product = require("../models/productModel");
const Category = require("../models/categoryModel");
const User = require("../models/userModel");
const ArtisanProfile = require("../models/artisanProfileModel");

const {
  uploadImage,
  deleteImage
} = require("../services/imageUploadService");

const SEARCH_ALIASES = {
  earing: "earring",
  earings: "earring",
  earrings: "earring",
  earring: "earring",
  jewellry: "jewellery",
  jewelry: "jewellery",
  jewlery: "jewellery",
  jhumkas: "jhumka",
  necklaces: "necklace",
  bracelets: "bracelet",
  pendants: "pendant",
  pots: "pottery",
  pot: "pottery",
  ceramic: "ceramics",
  vases: "vase",
  bowls: "bowl",
  mugs: "mug",
  cups: "cup",
  planters: "planter",
  platters: "platter",
  paintings: "painting",
  artwork: "art",
  artworks: "art",
  bags: "bag",
  totes: "tote",
  scarves: "scarf",
  dupattas: "dupatta",
  pouches: "pouch",
  candles: "candle",
  gifts: "gift",
  hampers: "hamper",
  boxes: "box",
  lamps: "lamp",
  trays: "tray",
  hangings: "hanging",
  accessory: "accessories"
};

const normalizeSlug = (value = "") =>
  String(value)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const buildSearchVariants = (rawSearch) => {
  const tokens = String(rawSearch)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  return tokens.map((token) => {
    const variants = new Set([token]);
    if (SEARCH_ALIASES[token]) {
      variants.add(SEARCH_ALIASES[token]);
    }
    if (token.endsWith("ies") && token.length > 4) {
      variants.add(`${token.slice(0, -3)}y`);
    } else if (token.endsWith("es") && token.length > 3) {
      variants.add(token.slice(0, -2));
    } else if (token.endsWith("s") && token.length > 3) {
      variants.add(token.slice(0, -1));
    } else if (token.length > 2) {
      variants.add(`${token}s`);
    }
    return Array.from(variants).map((v) =>
      v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
  });
};

const parseCollectionTags = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to comma-separated parsing
      }
    }
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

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

// 1. CREATE PRODUCT
const createProduct = async (req, res) => {
  let uploadedImages = [];

  try {
    const {
      name,
      shortDescription,
      description,
      price,
      category,
      stock,
      materials,
      craftsmanship,
      color,
      dimensions,
      weight,
      careInstructions,
      shippingInfo,
      collectionTags,
      isFeatured
    } = req.body;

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

    if (!Number.isFinite(productPrice) || productPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid positive product price"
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
    const imageUrls = uploadedImages.map((image) => image.url);

    const product = await Product.create({
      name: name.trim(),
      slug: normalizeSlug(name.trim()),
      shortDescription:
        typeof shortDescription === "string" ? shortDescription.trim() : "",
      description: description.trim(),
      price: productPrice,
      mainImage: imageUrls[0] || "",
      images: imageUrls,
      imagePublicIds: uploadedImages.map((image) => image.publicId),
      category,
      artisan: req.user._id,
      stock: productStock,
      materials: typeof materials === "string" ? materials.trim() : "",
      craftsmanship: typeof craftsmanship === "string" ? craftsmanship.trim() : "",
      color: typeof color === "string" ? color.trim() : "",
      dimensions: typeof dimensions === "string" ? dimensions.trim() : "",
      weight: typeof weight === "string" ? weight.trim() : "",
      careInstructions:
        typeof careInstructions === "string" ? careInstructions.trim() : "",
      shippingInfo:
        typeof shippingInfo === "string" && shippingInfo.trim()
          ? shippingInfo.trim()
          : undefined,
      collectionTags: parseCollectionTags(collectionTags),
      isFeatured: isFeatured === true || isFeatured === "true"
    });

    const populated = await Product.findById(product._id)
      .populate("category", "name")
      .populate("artisan", "name");

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: populated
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

// 2. GET ALL ACTIVE PRODUCTS WITH SEARCH, FILTERS, SORTING, PAGINATION
const getAllProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      collection,
      artisan,
      minPrice,
      maxPrice,
      inStock,
      featured,
      material,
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
    }).select("_id name");

    const approvedArtisanIds = approvedArtisans.map((a) => a._id);

    if (artisan) {
      if (mongoose.Types.ObjectId.isValid(artisan)) {
        const isApproved = approvedArtisanIds.some(
          (id) => String(id) === String(artisan)
        );
        filter.artisan = isApproved ? artisan : { $in: [] };
      } else {
        const safeArtisan = String(artisan)
          .trim()
          .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const matched = approvedArtisans
          .filter((a) => new RegExp(safeArtisan, "i").test(a.name))
          .map((a) => a._id);
        filter.artisan = { $in: matched };
      }
    } else {
      filter.artisan = { $in: approvedArtisanIds };
    }

    // CATEGORY FILTER (supports ObjectId OR slug/name)
    if (category) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const targetSlug = normalizeSlug(category);
        const allCategories = await Category.find({ isActive: true }).select(
          "_id name"
        );
        const matchedCat = allCategories.find(
          (c) => normalizeSlug(c.name) === targetSlug
        );
        if (matchedCat) {
          filter.category = matchedCat._id;
        } else {
          return res.status(200).json({
            success: true,
            total: 0,
            page: 1,
            pages: 0,
            products: []
          });
        }
      }
    }

    // COLLECTION FILTER
    if (collection && typeof collection === "string" && collection.trim()) {
      filter.collectionTags = normalizeSlug(collection);
    }

    // IN-STOCK FILTER
    if (inStock === "true" || inStock === true) {
      filter.stock = { $gt: 0 };
    } else if (inStock === "false") {
      filter.stock = { $eq: 0 };
    }

    // FEATURED FILTER
    if (featured === "true" || featured === true) {
      filter.isFeatured = true;
    }

    // MATERIAL FILTER
    if (material && typeof material === "string" && material.trim()) {
      const safeMaterial = material
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.materials = { $regex: safeMaterial, $options: "i" };
    }

    // SEARCH (matches product name, shortDescription, description, materials, category name, artisan name, shopName)
    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid search value"
        });
      }

      if (search.trim()) {
        const tokenVariantGroups = buildSearchVariants(search);
        const [allCategories, publishedShops] = await Promise.all([
          Category.find({ isActive: true }).select("_id name"),
          ArtisanProfile.find({ isPublished: true }).select("artisan shopName")
        ]);

        const tokenClauses = tokenVariantGroups.map((variants) => {
          const pattern = variants.join("|");
          const regex = new RegExp(pattern, "i");

          const matchedCategoryIds = allCategories
            .filter((c) => regex.test(c.name))
            .map((c) => c._id);

          const matchedShopArtisanIds = publishedShops
            .filter((s) => regex.test(s.shopName))
            .map((s) => s.artisan);

          const matchedArtisanIds = approvedArtisans
            .filter((a) => regex.test(a.name))
            .map((a) => a._id)
            .concat(matchedShopArtisanIds);

          const orList = [
            { name: regex },
            { shortDescription: regex },
            { description: regex },
            { materials: regex },
            { craftsmanship: regex },
            { color: regex }
          ];

          if (matchedCategoryIds.length > 0) {
            orList.push({ category: { $in: matchedCategoryIds } });
          }

          if (matchedArtisanIds.length > 0) {
            orList.push({ artisan: { $in: matchedArtisanIds } });
          }

          return { $or: orList };
        });

        if (tokenClauses.length > 0) {
          filter.$and = [...(filter.$and || []), ...tokenClauses];
        }
      }
    }

    // PRICE FILTERS
    if (minPrice !== undefined && minPrice !== "") {
      const minimum = Number(minPrice);
      if (!Number.isFinite(minimum) || minimum < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid minimum price"
        });
      }
      filter.price = { ...filter.price, $gte: minimum };
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      const maximum = Number(maxPrice);
      if (!Number.isFinite(maximum) || maximum < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid maximum price"
        });
      }
      filter.price = { ...filter.price, $lte: maximum };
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
      "price-high": { price: -1 },
      "name-asc": { name: 1 },
      "name-desc": { name: -1 }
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

// 2B. SEARCH AUTOCOMPLETE SUGGESTIONS
const getSearchSuggestions = async (req, res) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

    if (!q || q.length < 1) {
      return res.status(200).json({
        success: true,
        suggestions: { products: [], categories: [], artisans: [] }
      });
    }

    const safeQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(safeQ, "i");

    const approvedArtisans = await User.find({
      role: "artisan",
      artisanStatus: "approved"
    }).select("_id name");

    const approvedIds = approvedArtisans.map((a) => a._id);

    const [products, categories, shops] = await Promise.all([
      Product.find({
        isActive: true,
        artisan: { $in: approvedIds },
        $or: [{ name: regex }, { materials: regex }]
      })
        .select("_id name price images category")
        .populate("category", "name")
        .limit(5),
      Category.find({ isActive: true, name: regex })
        .select("_id name image")
        .limit(4),
      ArtisanProfile.find({
        isPublished: true,
        artisan: { $in: approvedIds },
        shopName: regex
      })
        .select("_id shopName city state profileImage")
        .limit(4)
    ]);

    const matchingArtisans = approvedArtisans
      .filter((a) => regex.test(a.name))
      .slice(0, 4)
      .map((a) => ({ _id: a._id, name: a.name }));

    return res.status(200).json({
      success: true,
      suggestions: {
        products,
        categories,
        shops,
        artisans: matchingArtisans
      }
    });
  } catch (error) {
    console.error("Suggestions error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch suggestions"
    });
  }
};

// 3. GET ARTISAN'S OWN PRODUCTS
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

// 4. UPDATE PRODUCT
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
      shortDescription,
      description,
      price,
      stock,
      category,
      materials,
      craftsmanship,
      color,
      dimensions,
      weight,
      careInstructions,
      shippingInfo,
      collectionTags,
      isFeatured,
      isActive
    } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty"
        });
      }
      product.name = name.trim();
    }

    if (shortDescription !== undefined && typeof shortDescription === "string") {
      product.shortDescription = shortDescription.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty"
        });
      }
      product.description = description.trim();
    }

    if (price !== undefined) {
      const productPrice = Number(price);
      if (price === "" || !Number.isFinite(productPrice) || productPrice <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid product price"
        });
      }
      product.price = productPrice;
    }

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

    const stringFields = {
      materials,
      craftsmanship,
      color,
      dimensions,
      weight,
      careInstructions,
      shippingInfo
    };

    Object.entries(stringFields).forEach(([key, value]) => {
      if (value !== undefined && typeof value === "string") {
        product[key] = value.trim();
      }
    });

    if (collectionTags !== undefined) {
      product.collectionTags = parseCollectionTags(collectionTags);
    }

    if (isFeatured !== undefined) {
      product.isFeatured = isFeatured === true || isFeatured === "true";
    }

    if (isActive !== undefined) {
      product.isActive = isActive === true || isActive === "true";
    }

    uploadedImages = await uploadProductImages(req.files);

    if (uploadedImages.length > 0) {
      product.images.push(...uploadedImages.map((image) => image.url));
      if (!product.mainImage) {
        product.mainImage = product.images[0] || "";
      }
      product.imagePublicIds.push(
        ...uploadedImages.map((image) => image.publicId)
      );
    }

    await product.save();

    const populated = await Product.findById(product._id)
      .populate("category", "name")
      .populate("artisan", "name");

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: populated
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

// 4B. QUICK STOCK UPDATE (ARTISAN INVENTORY)
const updateProductStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const productStock = Number(stock);
    if (stock === undefined || !Number.isInteger(productStock) || productStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number"
      });
    }

    const product = await Product.findOneAndUpdate(
      { _id: id, artisan: req.user._id },
      { stock: productStock },
      { new: true }
    ).populate("category", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found or access denied"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      product
    });
  } catch (error) {
    console.error("Update stock error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update stock"
    });
  }
};

// 5. DELETE PRODUCT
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
        console.error("Cloudinary image deletion failed:", result.reason);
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

// 6. GET SINGLE PRODUCT DETAILS + ARTISAN SHOP + RELATED PRODUCTS
const getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const queryFilter = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id, isActive: true }
      : { slug: normalizeSlug(id), isActive: true };

    const product = await Product.findOne(queryFilter)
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

    const approvedArtisans = await User.find({
      role: "artisan",
      artisanStatus: "approved"
    }).select("_id");

    const [artisanShop, relatedProducts] = await Promise.all([
      ArtisanProfile.findOne({
        artisan: product.artisan._id,
        isPublished: true
      }).select("shopName tagline description city state profileImage specialties"),
      Product.find({
        _id: { $ne: product._id },
        category: product.category?._id || product.category,
        isActive: true,
        artisan: { $in: approvedArtisans.map((a) => a._id) }
      })
        .populate("category", "name")
        .populate("artisan", "name")
        .sort({ createdAt: -1 })
        .limit(4)
    ]);

    return res.status(200).json({
      success: true,
      product,
      artisanShop: artisanShop || null,
      relatedProducts
    });
  } catch (error) {
    console.error("Get product details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product details"
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getSearchSuggestions,
  getMyProducts,
  updateProduct,
  updateProductStock,
  deleteProduct,
  getProductDetails
};
