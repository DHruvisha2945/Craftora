
const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    fullName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"]
    },

    addressLine: {
      type: String,
      required: true,
      trim: true
    },

    landmark: {
      type: String,
      trim: true,
      default: ""
    },

    city: {
      type: String,
      required: true,
      trim: true
    },

    state: {
      type: String,
      required: true,
      trim: true
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
       match: [/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"]
    },

    country: {
      type: String,
      default: "India",
      trim: true
    },

    addressType: {
      type: String,
      enum: ["home", "work", "other"],
      default: "home"
    },

    isDefault: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

const Address = mongoose.model("Address", addressSchema);

module.exports = Address;
