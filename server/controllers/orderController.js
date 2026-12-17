const mongoose = require("mongoose");
const { randomUUID } = require("crypto");

const Order = require("../models/orderModel");
const Cart = require("../models/cartModel");
const Product = require("../models/productModel");
const Address = require("../models/addressModel");
const User = require("../models/userModel");
const Category = require("../models/categoryModel");
const ArtisanProfile = require("../models/artisanProfileModel");

const createNotification = require("../services/notificationService");
const {
  calculateShippingCharge,
  deriveOrderStatus
} = require("../services/orderStatusService");
const { runWithTransaction } = require("../services/transactionService");

const applySession = (query, session) => (session ? query.session(session) : query);

// PLACE UNIFIED MULTI-ARTISAN ORDER / CHECKOUT (COD FIRST)
const placeOrder = async (req, res) => {
  const deductedItems = [];

  try {
    const {
      addressId,
      shippingAddress,
      saveAddress = false,
      paymentMethod = "cod"
    } = req.body;

    if (String(paymentMethod).toLowerCase() !== "cod") {
      return res.status(400).json({
        success: false,
        message: "Only Cash on Delivery is currently available"
      });
    }

    if (!addressId && !shippingAddress) {
      return res.status(400).json({
        success: false,
        message: "Please select or enter a valid delivery address"
      });
    }

    if (addressId && !mongoose.isValidObjectId(addressId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid delivery address ID"
      });
    }

    let createdOrder = null;
    let uniqueArtisanIds = [];

    await runWithTransaction(
      async (session) => {
        createdOrder = null;
        uniqueArtisanIds = [];
        deductedItems.length = 0;

        let resolvedAddress = null;

        if (addressId) {
          const saved = await applySession(
            Address.findOne({ _id: addressId, customer: req.user._id }),
            session
          );

          if (!saved) {
            const error = new Error("Delivery address not found");
            error.statusCode = 404;
            throw error;
          }

          resolvedAddress = {
            fullName: saved.fullName,
            phone: saved.phone,
            addressLine: saved.addressLine,
            landmark: saved.landmark || "",
            city: saved.city,
            state: saved.state,
            pincode: saved.pincode,
            country: saved.country || "India"
          };
        } else {
          const {
            fullName,
            phone,
            addressLine,
            landmark = "",
            city,
            state,
            pincode,
            country = "India"
          } = shippingAddress || {};

          if (
            !fullName?.trim() ||
            !phone?.trim() ||
            !addressLine?.trim() ||
            !city?.trim() ||
            !state?.trim() ||
            !pincode?.trim()
          ) {
            const error = new Error("Please provide all required address details");
            error.statusCode = 400;
            throw error;
          }

          if (!/^[6-9]\d{9}$/.test(phone.trim())) {
            const error = new Error("Enter a valid 10-digit mobile number");
            error.statusCode = 400;
            throw error;
          }

          if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
            const error = new Error("Enter a valid 6-digit pincode");
            error.statusCode = 400;
            throw error;
          }

          resolvedAddress = {
            fullName: fullName.trim(),
            phone: phone.trim(),
            addressLine: addressLine.trim(),
            landmark: String(landmark || "").trim(),
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            country: String(country || "India").trim()
          };

          if (saveAddress) {
            const existingCount = await applySession(
              Address.countDocuments({ customer: req.user._id }),
              session
            );

            await Address.create(
              [
                {
                  customer: req.user._id,
                  ...resolvedAddress,
                  isDefault: existingCount === 0
                }
              ],
              session ? { session } : {}
            );
          }
        }

        const cart = await applySession(
          Cart.findOne({ customer: req.user._id }),
          session
        );

        if (!cart || cart.items.length === 0) {
          const error = new Error("Your cart is empty");
          error.statusCode = 400;
          throw error;
        }

        await cart.populate({
          path: "items.product",
          options: session ? { session } : undefined
        });

        const orderItems = [];
        let subtotal = 0;
        const artisanIdSet = new Set();

        for (const cartItem of cart.items) {
          const product = cartItem.product;

          if (!product || !product.isActive) {
            const error = new Error("One or more products in your bag are unavailable");
            error.statusCode = 400;
            throw error;
          }

          if (!Number.isInteger(cartItem.quantity) || cartItem.quantity < 1) {
            const error = new Error("Invalid product quantity");
            error.statusCode = 400;
            throw error;
          }

          if (cartItem.quantity > product.stock) {
            const error = new Error(
              `Insufficient stock for ${product.name} (${product.stock} available)`
            );
            error.statusCode = 400;
            throw error;
          }

          const category = await applySession(
            Category.findOne({ _id: product.category, isActive: true }),
            session
          );

          if (!category) {
            const error = new Error(`${product.name} is currently unavailable`);
            error.statusCode = 400;
            throw error;
          }

          const artisan = await applySession(
            User.findOne({
              _id: product.artisan,
              role: "artisan",
              artisanStatus: "approved"
            }),
            session
          );

          if (!artisan) {
            const error = new Error(`${product.name} is currently unavailable`);
            error.statusCode = 400;
            throw error;
          }

          const shopProfile = await applySession(
            ArtisanProfile.findOne({ artisan: artisan._id }).select("shopName"),
            session
          );

          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: product._id,
              isActive: true,
              stock: { $gte: cartItem.quantity }
            },
            { $inc: { stock: -cartItem.quantity } },
            { returnDocument: "after", ...(session ? { session } : {}) }
          );

          if (!updatedProduct) {
            const error = new Error(
              `${product.name} is no longer available in the requested quantity`
            );
            error.statusCode = 400;
            throw error;
          }

          if (!session) {
            deductedItems.push({
              productId: product._id,
              quantity: cartItem.quantity
            });
          }

          const itemTotal = product.price * cartItem.quantity;
          subtotal += itemTotal;
          artisanIdSet.add(artisan._id.toString());

          orderItems.push({
            product: product._id,
            artisan: artisan._id,
            artisanName: shopProfile?.shopName || artisan.name,
            productName: product.name,
            productImage: product.images?.[0] || "",
            price: product.price,
            quantity: cartItem.quantity,
            itemTotal,
            itemStatus: "pending",
            statusUpdatedAt: new Date()
          });
        }

        uniqueArtisanIds = Array.from(artisanIdSet);

        const shippingCharge = calculateShippingCharge(subtotal);
        const totalAmount = subtotal + shippingCharge;
        const orderNumber = `ORD-${randomUUID().slice(0, 8).toUpperCase()}`;

        const [newOrder] = await Order.create(
          [
            {
              checkoutGroupId: randomUUID(),
              orderNumber,
              customer: req.user._id,
              items: orderItems,
              deliveryAddress: resolvedAddress,
              subtotal,
              shippingCharge,
              discount: 0,
              totalAmount,
              paymentMethod: "cod",
              paymentStatus: "pending",
              orderStatus: "pending",
              statusHistory: [
                {
                  status: "pending",
                  note: "Order placed via Cash on Delivery",
                  updatedBy: req.user._id,
                  timestamp: new Date()
                }
              ]
            }
          ],
          session ? { session } : {}
        );

        createdOrder = newOrder;

        cart.items = [];
        await cart.save(session ? { session } : undefined);
      },
      {
        onFallbackRollback: async () => {
          for (const d of deductedItems) {
            await Product.updateOne(
              { _id: d.productId },
              { $inc: { stock: d.quantity } }
            );
          }
        }
      }
    );

    const admins = await User.find({ role: "admin" }).select("_id");

    const notificationTasks = [
      createNotification({
        recipient: createdOrder.customer,
        title: "Order placed successfully!",
        message: `Your order ${createdOrder.orderNumber} (₹${createdOrder.totalAmount.toLocaleString("en-IN")}) has been placed.`,
        type: "order",
        relatedOrder: createdOrder._id
      }),
      ...uniqueArtisanIds.map((artisanId) =>
        createNotification({
          recipient: artisanId,
          title: "New order item received!",
          message: `Order ${createdOrder.orderNumber} includes your handmade creation(s). Review and confirm fulfillment.`,
          type: "order",
          relatedOrder: createdOrder._id
        })
      ),
      ...admins.map((admin) =>
        createNotification({
          recipient: admin._id,
          title: "New marketplace order",
          message: `Order ${createdOrder.orderNumber} placed for ₹${createdOrder.totalAmount.toLocaleString("en-IN")}.`,
          type: "order",
          relatedOrder: createdOrder._id
        })
      )
    ];

    await Promise.allSettled(notificationTasks);

    const populatedOrder = await Order.findById(createdOrder._id)
      .populate("items.artisan", "name")
      .populate("items.product", "name images category");

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: populatedOrder
    });
  } catch (error) {
    console.error("Place Order Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to place order"
    });
  }
};

// GET CUSTOMER ORDER HISTORY
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate("items.artisan", "name")
      .populate("items.product", "name images category")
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
    })
      .populate("items.artisan", "name")
      .populate("items.product", "name images category");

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

// CUSTOMER: CANCEL ORDER
const cancelMyOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason = "Cancelled by customer" } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    let updatedOrder = null;
    let notifiedArtisans = [];

    await runWithTransaction(async (session) => {
      const order = await applySession(
        Order.findOne({ _id: id, customer: req.user._id }),
        session
      );

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      if (order.orderStatus === "cancelled") {
        const error = new Error("Order is already cancelled");
        error.statusCode = 400;
        throw error;
      }

      const nonCancellable = order.items.some((item) =>
        ["processing", "shipped", "delivered"].includes(item.itemStatus)
      );

      if (nonCancellable) {
        const error = new Error(
          "Order cannot be cancelled because one or more items are already being prepared or shipped"
        );
        error.statusCode = 400;
        throw error;
      }

      const artisanIds = new Set();

      for (const item of order.items) {
        if (item.itemStatus !== "cancelled") {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            session ? { session } : {}
          );
          item.itemStatus = "cancelled";
          item.cancellationReason =
            String(reason).trim() || "Cancelled by customer";
          item.statusUpdatedAt = new Date();
          artisanIds.add(item.artisan.toString());
        }
      }

      notifiedArtisans = Array.from(artisanIds);
      order.orderStatus = deriveOrderStatus(order.items);
      order.cancellationReason =
        String(reason).trim() || "Cancelled by customer";
      order.statusHistory.push({
        status: "cancelled",
        note: order.cancellationReason,
        updatedBy: req.user._id,
        timestamp: new Date()
      });

      await order.save(session ? { session } : undefined);
      updatedOrder = order;
    });

    await Promise.allSettled([
      createNotification({
        recipient: updatedOrder.customer,
        title: "Order cancelled",
        message: `Your order ${updatedOrder.orderNumber} has been cancelled.`,
        type: "order",
        relatedOrder: updatedOrder._id
      }),
      ...notifiedArtisans.map((artisanId) =>
        createNotification({
          recipient: artisanId,
          title: "Order cancelled by customer",
          message: `Order ${updatedOrder.orderNumber} was cancelled by the customer.`,
          type: "order",
          relatedOrder: updatedOrder._id
        })
      )
    ]);

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order: updatedOrder
    });
  } catch (error) {
    console.error("Cancel Order Error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to cancel order"
    });
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderDetails,
  cancelMyOrder
};
