const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    slug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true
    },

    shortDescription: {
      type: String,
      trim: true,
      default: ""
    },

    description: {
      type: String,
      required: true,
      trim: true
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    // Primary product photograph
    mainImage: {
      type: String,
      default: ""
    },

    // Full product gallery URLs (mainImage + additional perspectives)
    images: {
      type: [String],
      default: []
    },

    // Cloudinary IDs used to delete images from Cloudinary
    imagePublicIds: {
      type: [String],
      default: []
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },

    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },

    materials: {
      type: String,
      trim: true,
      default: ""
    },

    craftsmanship: {
      type: String,
      trim: true,
      default: ""
    },

    color: {
      type: String,
      trim: true,
      default: ""
    },

    dimensions: {
      type: String,
      trim: true,
      default: ""
    },

    weight: {
      type: String,
      trim: true,
      default: ""
    },

    careInstructions: {
      type: String,
      trim: true,
      default: ""
    },

    shippingInfo: {
      type: String,
      trim: true,
      default: "Dispatched within 3–5 business days from the artisan's studio."
    },

    collectionTags: {
      type: [String],
      default: []
    },

    isFeatured: {
      type: Boolean,
      default: false
    },

    isIllustrative: {
      type: Boolean,
      default: false
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

productSchema.index({ isActive: 1, category: 1, price: 1 });
productSchema.index({ artisan: 1, isActive: 1 });
productSchema.index({ collectionTags: 1, isActive: 1 });
productSchema.index({ createdAt: -1 });

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
