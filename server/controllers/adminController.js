const mongoose = require("mongoose");

const User = require("../models/userModel");
const Product = require("../models/productModel");
const Order = require("../models/orderModel");
const ArtisanProfile = require("../models/artisanProfileModel");
const AuditLog = require("../models/auditLogModel");
const Category = require("../models/categoryModel");
const createNotification = require("../services/notificationService");
const logAdminAction = require("../services/auditService");

// 1. ADMIN OVERVIEW (100% REAL DATABASE STATS)
const getAdminOverview = async (req, res) => {
  try {
    const [
      totalCustomers,
      pendingArtisans,
      approvedArtisans,
      rejectedArtisans,
      totalProducts,
      activeProducts,
      totalOrders,
      orderStatusCounts,
      revenueResult,
      recentOrders,
      recentLogs,
      productsByCategory
    ] = await Promise.all([
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "artisan", artisanStatus: "pending" }),
      User.countDocuments({ role: "artisan", artisanStatus: "approved" }),
      User.countDocuments({ role: "artisan", artisanStatus: "rejected" }),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.aggregate([
        { $group: { _id: "$orderStatus", count: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $match: { orderStatus: { $ne: "cancelled" } } },
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
      ]),
      Order.find()
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
      AuditLog.find()
        .populate("admin", "name email")
        .sort({ createdAt: -1 })
        .limit(6),
      Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 } } }
      ])
    ]);

    const categories = await Category.find({ isActive: true }).select("name");
    const catMap = new Map(categories.map((c) => [String(c._id), c.name]));

    const categoryDistribution = productsByCategory.map((item) => ({
      category: catMap.get(String(item._id)) || "Other",
      count: item.count
    }));

    const statusBreakdown = {};
    for (const row of orderStatusCounts) {
      statusBreakdown[row._id] = row.count;
    }

    const totalRevenue = revenueResult?.[0]?.totalRevenue || 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalArtisans: pendingArtisans + approvedArtisans + rejectedArtisans,
        pendingArtisans,
        approvedArtisans,
        rejectedArtisans,
        totalProducts,
        activeProducts,
        totalOrders,
        totalRevenue,
        statusBreakdown,
        categoryDistribution
      },
      recentOrders,
      recentLogs
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load admin overview"
    });
  }
};

// 2. GET ALL CUSTOMERS WITH REAL ORDER STATS
const getAllCustomersAdmin = async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const filter = { role: "customer" };

    if (search) {
      const regex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const [customers, orderStats] = await Promise.all([
      User.find(filter).select("-password").sort({ createdAt: -1 }),
      Order.aggregate([
        {
          $group: {
            _id: "$customer",
            orderCount: { $sum: 1 },
            totalSpent: {
              $sum: {
                $cond: [{ $ne: ["$orderStatus", "cancelled"] }, "$totalAmount", 0]
              }
            }
          }
        }
      ])
    ]);

    const statMap = new Map(
      orderStats.map((s) => [String(s._id), s])
    );

    const enriched = customers.map((customer) => {
      const stat = statMap.get(String(customer._id));
      return {
        ...customer.toObject(),
        orderCount: stat?.orderCount || 0,
        totalSpent: stat?.totalSpent || 0
      };
    });

    return res.status(200).json({
      success: true,
      total: enriched.length,
      customers: enriched
    });
  } catch (error) {
    console.error("Get customers error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch customers"
    });
  }
};

// 3. GET ALL ARTISANS (FILTERABLE BY STATUS)
const getAllArtisansAdmin = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { role: "artisan" };

    if (status && ["pending", "approved", "rejected"].includes(status)) {
      filter.artisanStatus = status;
    }

    const [artisans, profiles, productCounts] = await Promise.all([
      User.find(filter).select("-password").sort({ createdAt: -1 }),
      ArtisanProfile.find().select(
        "artisan shopName city state isPublished specialties"
      ),
      Product.aggregate([
        { $group: { _id: "$artisan", productCount: { $sum: 1 } } }
      ])
    ]);

    const profileMap = new Map(profiles.map((p) => [String(p.artisan), p]));
    const countMap = new Map(
      productCounts.map((c) => [String(c._id), c.productCount])
    );

    const enriched = artisans.map((artisan) => ({
      ...artisan.toObject(),
      shopProfile: profileMap.get(String(artisan._id)) || null,
      productCount: countMap.get(String(artisan._id)) || 0
    }));

    return res.status(200).json({
      success: true,
      total: enriched.length,
      artisans: enriched
    });
  } catch (error) {
    console.error("Get artisans error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch artisans"
    });
  }
};

// 4. GET ALL PENDING ARTISANS
const getPendingArtisans = async (req, res) => {
  try {
    const artisans = await User.find({
      role: "artisan",
      artisanStatus: "pending"
    })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: artisans.length,
      artisans
    });
  } catch (error) {
    console.error("Fetch pending artisans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch pending artisans"
    });
  }
};

// 5. APPROVE OR REJECT AN ARTISAN
const updateArtisanStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const status = req.body?.status?.trim()?.toLowerCase();

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artisan ID"
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected"
      });
    }

    const artisan = await User.findById(id);

    if (!artisan || artisan.role !== "artisan") {
      return res.status(404).json({
        success: false,
        message: "Artisan not found"
      });
    }

    const previousStatus = artisan.artisanStatus;
    artisan.artisanStatus = status;
    await artisan.save();

    if (status === "approved") {
      await ArtisanProfile.findOneAndUpdate(
        { artisan: artisan._id },
        {
          $setOnInsert: {
            artisan: artisan._id,
            shopName: `${artisan.name}'s Studio`,
            description: `Handcrafted creations by ${artisan.name}.`,
            isPublished: true
          }
        },
        { upsert: true, new: true }
      );
    } else if (status === "rejected") {
      await ArtisanProfile.updateOne(
        { artisan: artisan._id },
        { $set: { isPublished: false } }
      );
    }

    const notificationMessages = {
      approved: {
        title: "Congratulations! Your artisan account is approved.",
        message:
          "Your Craftora artisan account has been approved. You can now manage your studio and sell handmade products."
      },
      rejected: {
        title: "Artisan application update",
        message:
          "Your Craftora artisan application was not approved at this time. Please contact support for more details."
      }
    };

    const notification = notificationMessages[status];

    await Promise.allSettled([
      createNotification({
        recipient: artisan._id,
        title: notification.title,
        message: notification.message,
        type: "artisan"
      }),
      logAdminAction({
        admin: req.user._id,
        action: `ARTISAN_${status.toUpperCase()}`,
        targetType: "artisan",
        targetId: artisan._id,
        summary: `${status === "approved" ? "Approved" : "Rejected"} artisan ${artisan.name} (${artisan.email})`,
        details: { previousStatus, newStatus: status }
      })
    ]);

    return res.status(200).json({
      success: true,
      message: `Artisan ${status} successfully!`,
      artisan: {
        id: artisan._id,
        _id: artisan._id,
        name: artisan.name,
        email: artisan.email,
        artisanStatus: artisan.artisanStatus
      }
    });
  } catch (error) {
    console.error("Artisan status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update artisan status"
    });
  }
};

// 6. ADMIN: GET ALL PRODUCTS
const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name")
      .populate("artisan", "name email artisanStatus")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: products.length,
      products
    });
  } catch (error) {
    console.error("Fetch admin products error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch products"
    });
  }
};

// 7. ADMIN: ACTIVATE OR DEACTIVATE PRODUCT
const updateProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false"
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    product.isActive = isActive;
    await product.save();

    await Promise.allSettled([
      logAdminAction({
        admin: req.user._id,
        action: isActive ? "PRODUCT_ACTIVATED" : "PRODUCT_DEACTIVATED",
        targetType: "product",
        targetId: product._id,
        summary: `${isActive ? "Activated" : "Deactivated"} product "${product.name}"`,
        details: { isActive }
      }),
      createNotification({
        recipient: product.artisan,
        title: isActive ? "Product activated" : "Product deactivated",
        message: `Your product "${product.name}" has been ${
          isActive ? "activated" : "deactivated"
        } by an administrator.`,
        type: "product"
      })
    ]);

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Product activated successfully!"
        : "Product deactivated successfully!",
      product
    });
  } catch (error) {
    console.error("Update product status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update product status"
    });
  }
};

// 8. ADMIN: GET AUDIT LOGS
const getAuditLogsAdmin = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

    const [total, logs] = await Promise.all([
      AuditLog.countDocuments(),
      AuditLog.find()
        .populate("admin", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
    ]);

    return res.status(200).json({
      success: true,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      logs
    });
  } catch (error) {
    console.error("Get audit logs error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch audit logs"
    });
  }
};

module.exports = {
  getAdminOverview,
  getAllCustomersAdmin,
  getAllArtisansAdmin,
  getPendingArtisans,
  updateArtisanStatus,
  getAllProductsAdmin,
  updateProductStatus,
  getAuditLogsAdmin
};
