const mongoose = require("mongoose");
const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const createNotification = require("../services/notificationService");
const logAdminAction = require("../services/auditService");
const { deriveOrderStatus } = require("../services/orderStatusService");
const { runWithTransaction } = require("../services/transactionService");

// ADMIN: GET ALL ORDERS
const getAllOrdersAdmin = async (req, res) => {
  try {
    const {
      status,
      paymentStatus,
      search,
      page = 1,
      limit = 20
    } = req.query;

    const filter = {};

    const allowedOrderStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled"
    ];

    const allowedPaymentStatuses = ["pending", "paid", "failed", "refunded"];

    if (status) {
      if (!allowedOrderStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status"
        });
      }
      filter.orderStatus = status;
    }

    if (paymentStatus) {
      if (!allowedPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status"
        });
      }
      filter.paymentStatus = paymentStatus;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { orderNumber: searchRegex },
        { "items.productName": searchRegex },
        { "deliveryAddress.fullName": searchRegex }
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 20));

    const [total, orders] = await Promise.all([
      Order.countDocuments(filter),
      Order.find(filter)
        .populate("customer", "name email")
        .populate("items.artisan", "name email")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
    ]);

    res.status(200).json({
      success: true,
      total,
      currentPage,
      totalPages: Math.ceil(total / pageLimit),
      orders
    });
  } catch (error) {
    console.error("Get all admin orders error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch orders"
    });
  }
};

// ADMIN: GET SINGLE ORDER DETAILS
const getOrderDetailsAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await Order.findById(id)
      .populate("customer", "name email")
      .populate("items.artisan", "name email")
      .populate("items.product", "name images");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error("Get admin order details error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch order details"
    });
  }
};

// ADMIN: UPDATE COD PAYMENT STATUS
const updatePaymentStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    if (!["paid", "pending"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Payment status must be paid or pending"
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.paymentMethod !== "cod") {
      return res.status(400).json({
        success: false,
        message: "This endpoint only supports Cash on Delivery orders"
      });
    }

    if (paymentStatus === "paid" && order.orderStatus !== "delivered") {
      return res.status(400).json({
        success: false,
        message: "Payment can only be marked paid after delivery"
      });
    }

    if (order.orderStatus === "cancelled" && paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Payment cannot be collected for cancelled orders"
      });
    }

    const previousPaymentStatus = order.paymentStatus;
    order.paymentStatus = paymentStatus;
    await order.save();

    await logAdminAction({
      admin: req.user._id,
      action: "ORDER_PAYMENT_UPDATED",
      targetType: "order",
      targetId: order._id,
      summary: `Marked payment for ${order.orderNumber} as ${paymentStatus}`,
      details: { previousPaymentStatus, paymentStatus }
    });

    if (paymentStatus === "paid" && previousPaymentStatus !== "paid") {
      await createNotification({
        recipient: order.customer,
        title: "Payment Received",
        message: `Payment for order ${order.orderNumber} has been recorded as received.`,
        type: "payment",
        relatedOrder: order._id
      });
    }

    res.status(200).json({
      success: true,
      message: `Payment marked as ${paymentStatus}`,
      order
    });
  } catch (error) {
    console.error("Update admin payment status error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to update payment status"
    });
  }
};

// ADMIN: UPDATE ORDER STATUS (OR CANCEL WITH STOCK RESTORE)
const updateOrderStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const rawStatus = req.body?.status || req.body?.orderStatus;
    const status = typeof rawStatus === "string" ? rawStatus.trim().toLowerCase() : "";
    const reason = typeof req.body?.reason === "string" ? req.body.reason.trim() : "";

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const allowed = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled"
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    let updatedOrder = null;

    await runWithTransaction(async (session) => {
      const query = Order.findById(id);
      const order = await (session ? query.session(session) : query);
      if (!order) {
        const err = new Error("Order not found");
        err.statusCode = 404;
        throw err;
      }

      if (order.orderStatus === "cancelled" && status !== "cancelled") {
        const err = new Error("Cancelled orders cannot be reopened");
        err.statusCode = 400;
        throw err;
      }

      for (const item of order.items) {
        if (item.itemStatus !== "cancelled") {
          if (status === "cancelled") {
            await Product.updateOne(
              { _id: item.product },
              { $inc: { stock: item.quantity } },
              session ? { session } : {}
            );
            item.cancellationReason = reason || "Cancelled by administrator";
          }
          item.itemStatus = status;
          item.statusUpdatedAt = new Date();
        }
      }

      order.orderStatus = deriveOrderStatus(order.items);
      if (status === "cancelled") {
        order.cancellationReason = reason || "Cancelled by administrator";
      }
      order.statusHistory.push({
        status: order.orderStatus,
        note: reason || `Order status updated to ${status} by administrator`,
        updatedBy: req.user._id,
        timestamp: new Date()
      });

      await order.save(session ? { session } : undefined);
      updatedOrder = order;
    });

    await Promise.allSettled([
      logAdminAction({
        admin: req.user._id,
        action: "ORDER_STATUS_UPDATED",
        targetType: "order",
        targetId: updatedOrder._id,
        summary: `Updated order ${updatedOrder.orderNumber} status to ${status}`,
        details: { status, reason }
      }),
      createNotification({
        recipient: updatedOrder.customer,
        title: `Order ${status}`,
        message: `Your order ${updatedOrder.orderNumber} status is now ${status}.`,
        type: "order",
        relatedOrder: updatedOrder._id
      })
    ]);

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      order: updatedOrder
    });
  } catch (error) {
    console.error("Update admin order status error:", error);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to update order status"
    });
  }
};

module.exports = {
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
  updatePaymentStatusAdmin,
  updateOrderStatusAdmin
};
