const mongoose = require("mongoose");

const artisanProfileSchema = new mongoose.Schema(
  {
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    shopName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },

    tagline: {
      type: String,
      trim: true,
      maxlength: 140,
      default: ""
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    story: {
      type: String,
      trim: true,
      maxlength: 2500,
      default: ""
    },

    profileImage: {
      type: String,
      default: ""
    },

    bannerImage: {
      type: String,
      default: ""
    },

    phone: {
      type: String,
      trim: true,
      default: ""
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: ""
    },

    city: {
      type: String,
      trim: true,
      default: ""
    },

    state: {
      type: String,
      trim: true,
      default: ""
    },

    country: {
      type: String,
      trim: true,
      default: "India"
    },

    specialties: {
      type: [String],
      default: []
    },

    isPublished: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

const ArtisanProfile = mongoose.model(
  "ArtisanProfile",
  artisanProfileSchema
);

module.exports = ArtisanProfile;
