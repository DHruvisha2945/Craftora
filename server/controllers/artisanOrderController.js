const mongoose = require("mongoose");

const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const ArtisanProfile = require("../models/artisanProfileModel");
const createNotification = require("../services/notificationService");
const { deriveOrderStatus } = require("../services/orderStatusService");

// Filter order items to ONLY those belonging to this artisan
const projectOrderForArtisan = (orderDoc, artisanId) => {
  const order = orderDoc.toObject ? orderDoc.toObject() : orderDoc;
  const artisanItems = (order.items || []).filter(
    (item) => String(item.artisan?._id || item.artisan) === String(artisanId)
  );

  const artisanSubtotal = artisanItems.reduce(
    (sum, item) => sum + Number(item.itemTotal || 0),
    0
  );

  const itemStatuses = artisanItems.map((i) => i.itemStatus || "pending");
  let artisanFulfillmentStatus = "pending";
  if (itemStatuses.length > 0) {
    if (itemStatuses.every((s) => s === "cancelled")) {
      artisanFulfillmentStatus = "cancelled";
    } else if (itemStatuses.every((s) => s === "delivered" || s === "cancelled")) {
      artisanFulfillmentStatus = "delivered";
    } else if (itemStatuses.some((s) => s === "shipped")) {
      artisanFulfillmentStatus = "shipped";
    } else if (itemStatuses.some((s) => s === "processing")) {
      artisanFulfillmentStatus = "processing";
    } else if (itemStatuses.some((s) => s === "confirmed")) {
      artisanFulfillmentStatus = "confirmed";
    }
  }

  return {
    _id: order._id,
    orderNumber: order.orderNumber,
    customer: order.customer,
    deliveryAddress: order.deliveryAddress,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    orderStatus: artisanFulfillmentStatus,
    overallOrderStatus: order.orderStatus,
    items: artisanItems,
    artisanSubtotal,
    totalAmount: artisanSubtotal,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt
  };
};

// GET ARTISAN DASHBOARD STATS (REAL DB DATA)
const getArtisanDashboardStats = async (req, res) => {
  try {
    const artisanId = req.user._id;

    const [products, orders, shopProfile] = await Promise.all([
      Product.find({ artisan: artisanId }).select("stock isActive"),
      Order.find({ "items.artisan": artisanId })
        .populate("customer", "name email")
        .sort({ createdAt: -1 }),
      ArtisanProfile.findOne({ artisan: artisanId }).select(
        "shopName isPublished"
      )
    ]);

    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.isActive).length;
    const outOfStockCount = products.filter((p) => p.stock === 0).length;
    const lowStockCount = products.filter(
      (p) => p.stock > 0 && p.stock <= 5
    ).length;

    let pendingItemsCount = 0;
    let deliveredItemsCount = 0;
    let totalEarnings = 0;

    const projectedOrders = orders.map((order) => {
      const projected = projectOrderForArtisan(order, artisanId);
      for (const item of projected.items) {
        if (["pending", "confirmed", "processing"].includes(item.itemStatus)) {
          pendingItemsCount += item.quantity;
        }
        if (item.itemStatus === "delivered") {
          deliveredItemsCount += item.quantity;
        }
        if (item.itemStatus !== "cancelled") {
          totalEarnings += Number(item.itemTotal || 0);
        }
      }
      return projected;
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        activeProducts,
        outOfStockCount,
        lowStockCount,
        totalOrders: projectedOrders.length,
        pendingItemsCount,
        deliveredItemsCount,
        totalEarnings,
        shopConfigured: Boolean(shopProfile),
        shopPublished: Boolean(shopProfile?.isPublished),
        shopName: shopProfile?.shopName || ""
      },
      recentOrders: projectedOrders.slice(0, 5)
    });
  } catch (error) {
    console.error("Artisan dashboard stats error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard stats"
    });
  }
};

// GET ALL ORDERS CONTAINING LOGGED-IN ARTISAN'S ITEMS
const getMyArtisanOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      "items.artisan": req.user._id
    })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    const artisanOrders = orders.map((order) =>
      projectOrderForArtisan(order, req.user._id)
    );

    return res.status(200).json({
      success: true,
      total: artisanOrders.length,
      orders: artisanOrders
    });
  } catch (error) {
    console.error("Get Artisan Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch artisan orders"
    });
  }
};

// GET SINGLE ARTISAN ORDER (ONLY THIS ARTISAN'S ITEMS)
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
      "items.artisan": req.user._id
    }).populate("customer", "name email");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      order: projectOrderForArtisan(order, req.user._id)
    });
  } catch (error) {
    console.error("Get Artisan Order Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details"
    });
  }
};

// UPDATE ONLY THIS ARTISAN'S ITEMS' FULFILLMENT STATUS
const updateArtisanOrderStatus = async (req, res) => {
  let session;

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

    const allowedTransitions = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["processing", "cancelled"],
      processing: ["shipped"],
      shipped: ["delivered"],
      delivered: [],
      cancelled: []
    };

    const validStatuses = [
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled"
    ];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status"
      });
    }

    if (status === "cancelled" && !reason) {
      return res.status(400).json({
        success: false,
        message: "Please provide a cancellation reason"
      });
    }

    session = await mongoose.startSession();
    let updatedOrder = null;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: id,
        "items.artisan": req.user._id
      }).session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      const myItems = order.items.filter(
        (item) => String(item.artisan) === String(req.user._id)
      );

      if (myItems.length === 0) {
        const error = new Error("No items found for your studio in this order");
        error.statusCode = 403;
        throw error;
      }

      let updatedAny = false;

      for (const item of myItems) {
        const currentStatus = item.itemStatus || "pending";
        if (currentStatus === status) continue;

        const allowed = allowedTransitions[currentStatus] || [];
        if (!allowed.includes(status)) {
          const error = new Error(
            `Cannot change item status for "${item.productName}" from ${currentStatus} to ${status}`
          );
          error.statusCode = 400;
          throw error;
        }

        if (status === "cancelled") {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
          item.cancellationReason = reason;
        }

        item.itemStatus = status;
        item.statusUpdatedAt = new Date();
        updatedAny = true;
      }

      if (!updatedAny) {
        const error = new Error(`Your items are already marked as ${status}`);
        error.statusCode = 400;
        throw error;
      }

      // Recompute order-level status without overwriting other artisans' items
      order.orderStatus = deriveOrderStatus(order.items);
      order.statusHistory.push({
        status: order.orderStatus,
        note: `${req.user.name} updated their item(s) to ${status}${reason ? `: ${reason}` : ""}`,
        updatedBy: req.user._id,
        timestamp: new Date()
      });

      await order.save({ session });
      updatedOrder = order;
    });

    const notificationMessages = {
      confirmed: {
        title: "Order item confirmed!",
        message: `${req.user.name} confirmed your item(s) in order ${updatedOrder.orderNumber}.`
      },
      processing: {
        title: "Your handmade piece is being prepared!",
        message: `${req.user.name} is preparing your item(s) in order ${updatedOrder.orderNumber}.`
      },
      shipped: {
        title: "Your order item has been shipped!",
        message: `${req.user.name} shipped your item(s) in order ${updatedOrder.orderNumber}.`
      },
      delivered: {
        title: "Order item delivered!",
        message: `Your item(s) from ${req.user.name} in order ${updatedOrder.orderNumber} have been delivered.`
      },
      cancelled: {
        title: "Order item cancelled",
        message: `${req.user.name} cancelled item(s) in order ${updatedOrder.orderNumber}. Reason: ${reason}`
      }
    };

    const notification = notificationMessages[status];
    await createNotification({
      recipient: updatedOrder.customer,
      title: notification.title,
      message: notification.message,
      type: "order",
      relatedOrder: updatedOrder._id
    });

    return res.status(200).json({
      success: true,
      message: `Your order items updated to ${status}`,
      order: projectOrderForArtisan(updatedOrder, req.user._id)
    });
  } catch (error) {
    console.error("Artisan Order Update Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to update order status"
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

module.exports = {
  getArtisanDashboardStats,
  getMyArtisanOrders,
  getArtisanOrderDetails,
  updateArtisanOrderStatus
};
