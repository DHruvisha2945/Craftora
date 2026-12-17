
const mongoose = require("mongoose");
const Order = require("../models/orderModel");
const createNotification = require("../services/notificationService");

// ADMIN: GET ALL ORDERS
const getAllOrdersAdmin = async (req, res) => {
  try {
    const {
      status,
      paymentStatus,
      search,
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    const allowedOrderStatuses = [
      "placed",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "rejected"
    ];

    const allowedPaymentStatuses = [
      "pending",
      "paid",
      "failed",
      "refunded"
    ];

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
        { "items.productName": searchRegex }
      ];
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(
      50,
      Math.max(1, Number(limit) || 10)
    );

    const total = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate("customer", "name email")
      .populate("artisan", "name email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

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
      .populate("artisan", "name email");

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

    // Only COD orders are supported
    if (order.paymentMethod !== "cod") {
      return res.status(400).json({
        success: false,
        message: "This endpoint only supports Cash on Delivery orders"
      });
    }

    // Payment can only be collected after delivery
    if (
      paymentStatus === "paid" &&
      order.orderStatus !== "delivered"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment can only be marked paid after delivery"
      });
    }

    // Cancelled and rejected orders cannot receive payment
    if (
      ["cancelled", "rejected"].includes(order.orderStatus) &&
      paymentStatus === "paid"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment cannot be collected for cancelled or rejected orders"
      });
    }

    if (order.paymentStatus === "refunded") {
      return res.status(400).json({
        success: false,
        message: "Refunded payment cannot be changed here"
      });
    }

    const previousPaymentStatus = order.paymentStatus;

    order.paymentStatus = paymentStatus;
    await order.save();

    // Notify customer when payment becomes paid
    if (
      paymentStatus === "paid" &&
      previousPaymentStatus !== "paid"
    ) {
      await createNotification({
        recipient: order.customer,
        title: "Payment Received",
        message: `Payment for order ${order.orderNumber} has been received successfully.`,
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


module.exports = {
  getAllOrdersAdmin,
  getOrderDetailsAdmin,
  updatePaymentStatusAdmin
};
