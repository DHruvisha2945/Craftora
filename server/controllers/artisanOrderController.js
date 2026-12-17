
const mongoose = require("mongoose");

const Order = require("../models/orderModel");
const Product = require("../models/productModel");

const createNotification = require("../services/notificationService");


// GET ALL ORDERS FOR LOGGED-IN ARTISAN
const getMyArtisanOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      artisan: req.user._id
    })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: orders.length,
      orders
    });

  } catch (error) {
    console.error("Get Artisan Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch artisan orders"
    });
  }
};


// GET SINGLE ARTISAN ORDER
const getArtisanOrderDetails = async (req, res) => {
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
      artisan: req.user._id
    }).populate("customer", "name email");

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
    console.error("Get Artisan Order Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details"
    });
  }
};


// UPDATE ARTISAN ORDER STATUS
const updateArtisanOrderStatus = async (req, res) => {
  let session;

  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    // VALIDATE ORDER ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    // VALIDATE STATUS
    const allowedTransitions = {
      placed: ["confirmed", "rejected"],
      confirmed: ["processing", "rejected"],
      processing: ["shipped"],
      shipped: ["delivered"],
      delivered: [],
      cancelled: [],
      rejected: []
    };

    const validStatuses = [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "rejected"
    ];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    // REJECTION REQUIRES A REASON
    if (status === "rejected" && !reason?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason"
      });
    }

    session = await mongoose.startSession();

    let updatedOrder;

    // TRANSACTION
    await session.withTransaction(async () => {

      // FIND ORDER BELONGING TO THIS ARTISAN
      const order = await Order.findOne({
        _id: id,
        artisan: req.user._id
      }).session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      // CHECK STATUS TRANSITION
      const allowedStatuses = allowedTransitions[order.orderStatus];

      if (!allowedStatuses || !allowedStatuses.includes(status)) {
        const error = new Error(
          `Cannot change order status from ${order.orderStatus} to ${status}`
        );

        error.statusCode = 400;
        throw error;
      }

      // IF ORDER IS REJECTED, RESTORE PRODUCT STOCK
      if (status === "rejected") {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product },
            {
              $inc: {
                stock: item.quantity
              }
            },
            { session }
          );
        }

        order.cancellationReason = reason.trim();
      }

      // UPDATE ORDER STATUS
      order.orderStatus = status;

      await order.save({ session });

      updatedOrder = order;
    });

    // TRANSACTION SUCCESSFUL
    // SEND CUSTOMER NOTIFICATION AFTER COMMIT

    const notificationMessages = {
      confirmed: {
        title: "Order confirmed!",
        message: `Your order ${updatedOrder.orderNumber} has been confirmed by the artisan.`
      },

      processing: {
        title: "Your order is being prepared!",
        message: `Your order ${updatedOrder.orderNumber} is now being prepared.`
      },

      shipped: {
        title: "Your order is on its way!",
        message: `Your order ${updatedOrder.orderNumber} has been shipped.`
      },

      delivered: {
        title: "Order delivered!",
        message: `Your order ${updatedOrder.orderNumber} has been delivered successfully.`
      },

      rejected: {
        title: "Order rejected",
        message: `Your order ${updatedOrder.orderNumber} was rejected. Reason: ${reason.trim()}`
      }
    };

    const notification = notificationMessages[status];

    try {
      await createNotification({
        recipient: updatedOrder.customer,
        title: notification.title,
        message: notification.message,
        type: "order",
        relatedOrder: updatedOrder._id
      });
    } catch (notificationError) {
      console.error(
        "Artisan Order Notification Error:",
        notificationError
      );
    }

    return res.status(200).json({
      success: true,
      message: `Order ${status} successfully!`,
      order: updatedOrder
    });

  } catch (error) {
    console.error("Artisan Order Update Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to update order status"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};


module.exports = {
  getMyArtisanOrders,
  getArtisanOrderDetails,
  updateArtisanOrderStatus
};
