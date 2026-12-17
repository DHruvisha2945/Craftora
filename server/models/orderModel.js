
const mongoose = require("mongoose");

// 1. INDIVIDUAL PRODUCT DETAILS INSIDE AN ORDER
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
    }
  },
  { _id: false }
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


// 3. MAIN ORDER SCHEMA
const orderSchema = new mongoose.Schema(
  {
    // Groups orders created from one checkout
    checkoutGroupId: {
      type: String,
      required: true,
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

    // One order belongs to one artisan
    artisan: {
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

    // Discount module is deferred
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

    // PAYMENT DETAILS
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

    // ORDER STATUS
    orderStatus: {
      type: String,
      enum: [
        "placed",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "rejected"
      ],
      default: "placed"
    },

    cancellationReason: {
      type: String,
      default: "",
      trim: true
    },

    // Optional payment reference for Razorpay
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


// 4. DATABASE INDEXES

// Customer order history
orderSchema.index({
  customer: 1,
  createdAt: -1
});

// Artisan order management
orderSchema.index({
  artisan: 1,
  createdAt: -1
});

// Orders created in one checkout
orderSchema.index({
  checkoutGroupId: 1,
  customer: 1
});

// Admin order management
orderSchema.index({
  orderStatus: 1,
  createdAt: -1
});


// 5. CREATE MODEL
const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
