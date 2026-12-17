const mongoose = require("mongoose");

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled"
];

// 1. INDIVIDUAL PRODUCT DETAILS INSIDE AN ORDER (SUPPORTS MULTI-ARTISAN FULFILLMENT)
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },

    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    artisanName: {
      type: String,
      default: "",
      trim: true
    },

    productName: {
      type: String,
      required: true,
      trim: true
    },

    productImage: {
      type: String,
      default: ""
    },

    price: {
      type: Number,
      required: true,
      min: 0
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number"
      }
    },

    itemTotal: {
      type: Number,
      required: true,
      min: 0
    },

    itemStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending"
    },

    cancellationReason: {
      type: String,
      default: "",
      trim: true
    },

    statusUpdatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

// 2. DELIVERY ADDRESS SNAPSHOT
const deliveryAddressSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    addressLine: {
      type: String,
      required: true,
      trim: true
    },

    landmark: {
      type: String,
      default: "",
      trim: true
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
      trim: true
    },

    country: {
      type: String,
      default: "India",
      trim: true
    }
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true
    },
    note: {
      type: String,
      default: "",
      trim: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

// 3. MAIN UNIFIED ORDER SCHEMA
const orderSchema = new mongoose.Schema(
  {
    checkoutGroupId: {
      type: String,
      default: "",
      index: true
    },

    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: "An order must contain at least one item"
      }
    },

    deliveryAddress: {
      type: deliveryAddressSchema,
      required: true
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0
    },

    shippingCharge: {
      type: Number,
      default: 0,
      min: 0
    },

    discount: {
      type: Number,
      default: 0,
      min: 0
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },

    paymentMethod: {
      type: String,
      enum: ["cod", "razorpay"],
      default: "cod"
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },

    orderStatus: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending"
    },

    cancellationReason: {
      type: String,
      default: "",
      trim: true
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: []
    },

    paymentDetails: {
      razorpayOrderId: {
        type: String,
        default: ""
      },
      razorpayPaymentId: {
        type: String,
        default: ""
      },
      razorpaySignature: {
        type: String,
        default: ""
      }
    }
  },
  {
    timestamps: true
  }
);

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ "items.artisan": 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
module.exports.ORDER_STATUSES = ORDER_STATUSES;
