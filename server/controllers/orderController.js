
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const Order = require("../models/orderModel");
const Cart = require("../models/cartModel");
const Product = require("../models/productModel");
const Address = require("../models/addressModel");
const User = require("../models/userModel");
const Category = require("../models/categoryModel");

const createNotification = require("../services/notificationService");


// PLACE ORDER / CHECKOUT
const placeOrder = async (req, res) => {
  let session;

  try {
    const { addressId, paymentMethod = "cod" } = req.body;

    // VALIDATE ADDRESS ID
    if (!mongoose.isValidObjectId(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid delivery address"
      });
    }

    // COD ONLY FOR NOW
    if (paymentMethod !== "cod") {
      return res.status(400).json({
        success: false,
        message: "Only Cash on Delivery is currently available"
      });
    }

    session = await mongoose.startSession();

    let createdOrders = [];

    // START DATABASE TRANSACTION
    await session.withTransaction(async () => {
      // Reset when MongoDB retries transaction
      createdOrders = [];

      // 1. FIND CUSTOMER ADDRESS
      const address = await Address.findOne({
        _id: addressId,
        customer: req.user._id
      }).session(session);

      if (!address) {
        const error = new Error("Delivery address not found");
        error.statusCode = 404;
        throw error;
      }

      // 2. FIND CUSTOMER CART
      const cart = await Cart.findOne({
        customer: req.user._id
      }).session(session);

      if (!cart || cart.items.length === 0) {
        const error = new Error("Your cart is empty");
        error.statusCode = 400;
        throw error;
      }

      // Populate cart products
      await cart.populate({
        path: "items.product",
        options: { session }
      });

      // 3. GROUP PRODUCTS BY ARTISAN
      const artisanGroups = new Map();

      for (const item of cart.items) {
        const product = item.product;

        if (!product || !product.isActive) {
          const error = new Error(
            "One or more products are unavailable"
          );
          error.statusCode = 400;
          throw error;
        }

        // Validate quantity
        if (
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
        ) {
          const error = new Error("Invalid product quantity");
          error.statusCode = 400;
          throw error;
        }

        // CHECK STOCK
        if (item.quantity > product.stock) {
          const error = new Error(
            `Insufficient stock for ${product.name}`
          );
          error.statusCode = 400;
          throw error;
        }

        // VERIFY PRODUCT CATEGORY
        const category = await Category.findOne({
          _id: product.category,
          isActive: true
        }).session(session);

        if (!category) {
          const error = new Error(
            `${product.name} is currently unavailable`
          );
          error.statusCode = 400;
          throw error;
        }

        // VERIFY ARTISAN ACCOUNT
        const artisan = await User.findOne({
          _id: product.artisan,
          role: "artisan",
          artisanStatus: "approved"
        }).session(session);

        if (!artisan) {
          const error = new Error(
            `${product.name} is currently unavailable`
          );
          error.statusCode = 400;
          throw error;
        }

        const artisanId = product.artisan.toString();

        // Create artisan group if it doesn't exist
        if (!artisanGroups.has(artisanId)) {
          artisanGroups.set(artisanId, {
            artisanId,
            items: [],
            subtotal: 0
          });
        }

        const group = artisanGroups.get(artisanId);

        const itemTotal = product.price * item.quantity;

        group.items.push({
          product: product._id,
          artisan: product.artisan,
          productName: product.name,
          productImage: product.images?.[0] || "",
          price: product.price,
          quantity: item.quantity,
          itemTotal
        });

        group.subtotal += itemTotal;
      }

      // 4. CREATE CHECKOUT GROUP ID
      const checkoutGroupId = randomUUID();

      // 5. DEDUCT STOCK AND CREATE ORDERS
      for (const group of artisanGroups.values()) {

        // Atomically deduct stock
        for (const item of group.items) {
          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: item.product,
              isActive: true,
              stock: { $gte: item.quantity }
            },
            {
              $inc: {
                stock: -item.quantity
              }
            },
            {
              new: true,
              session
            }
          );

          if (!updatedProduct) {
            const error = new Error(
              `${item.productName} is no longer available in the requested quantity`
            );
            error.statusCode = 400;
            throw error;
          }
        }

        const subtotal = group.subtotal;

        // Create separate order for each artisan
        const orderData = {
          checkoutGroupId,

          orderNumber: `ORD-${randomUUID()
            .slice(0, 8)
            .toUpperCase()}`,

          customer: req.user._id,
          artisan: group.artisanId,

          items: group.items,

          deliveryAddress: {
            fullName: address.fullName,
            phone: address.phone,
            addressLine: address.addressLine,
            landmark: address.landmark,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
            country: address.country
          },

          subtotal,
          shippingCharge: 0,
          discount: 0,
          totalAmount: subtotal,

          paymentMethod: "cod",
          paymentStatus: "pending",
          orderStatus: "placed"
        };

        const [newOrder] = await Order.create(
          [orderData],
          { session }
        );

        createdOrders.push(newOrder);
      }

      // 6. CLEAR CART ONLY AFTER ORDER CREATION
      cart.items = [];
      await cart.save({ session });
    });

    // TRANSACTION SUCCESSFUL
    // Notifications are created AFTER the transaction.

    const notificationTasks = [];

    for (const order of createdOrders) {

      // CUSTOMER NOTIFICATION
      notificationTasks.push(
        Promise.resolve().then(() =>
          createNotification({
            recipient: order.customer,
            title: "Order placed successfully!",
            message: `Your order ${order.orderNumber} has been placed successfully.`,
            type: "order",
            relatedOrder: order._id
          })
        )
      );

      // ARTISAN NOTIFICATION
      notificationTasks.push(
        Promise.resolve().then(() =>
          createNotification({
            recipient: order.artisan,
            title: "New order received!",
            message: `You have received a new order ${order.orderNumber}. Please check your orders.`,
            type: "order",
            relatedOrder: order._id
          })
        )
      );
    }

    // Notification failure must not make a successful order
    // appear unsuccessful to the customer.
    const notificationResults = await Promise.allSettled(
      notificationTasks
    );

    notificationResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Order notification error:",
          result.reason
        );
      }
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      totalOrders: createdOrders.length,
      orders: createdOrders
    });

  } catch (error) {
    console.error("Place Order Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to place order"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


// GET CUSTOMER ORDER HISTORY
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user._id
    })
      .populate("artisan", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: orders.length,
      orders
    });

  } catch (error) {
    console.error("Get My Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders"
    });
  }
};


// GET SINGLE ORDER DETAILS
const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findOne({
      _id: id,
      customer: req.user._id
    }).populate("artisan", "name");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      order
    });

  } catch (error) {
    console.error("Get Order Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details"
    });
  }
};


module.exports = {
  placeOrder,
  getMyOrders,
  getOrderDetails
};
