require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const { sanitizeInputs } = require("./middleware/securityMiddleware");

const artisanOrderRoutes = require("./routes/artisanOrderRoutes");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminOrderRoutes = require("./routes/adminOrderRoutes");
const artisanProfileRoutes = require("./routes/artisanProfileRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const addressRoutes = require("./routes/addressRoutes");
const adminShopRoutes = require("./routes/adminShopRoutes");
const publicShopRoutes = require("./routes/publicShopRoutes");
const publicEngagementRoutes = require("./routes/publicEngagementRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.set("trust proxy", 1);

const clientOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = [
  ...clientOrigins,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174"
];

// ===============================
// SECURITY & PARSING MIDDLEWARE
// ===============================

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(sanitizeInputs);

// ===============================
// HEALTH & ROOT ROUTES
// ===============================

app.get("/", (req, res) => {
  res.send("Welcome to Craftora Backend!");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Craftora API is working!"
  });
});

// Ensure database connection is established for serverless/API requests
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// ===============================
// API ROUTES
// ===============================

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/admin", adminShopRoutes);
app.use("/api/admin/orders", adminOrderRoutes);

app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);

app.use("/api/wishlist", wishlistRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/artisan-profile", artisanProfileRoutes);
app.use("/api/artisan/orders", artisanOrderRoutes);

app.use("/api/notifications", notificationRoutes);
app.use("/api/public/shops", publicShopRoutes);
app.use("/api", publicEngagementRoutes);

// ===============================
// 404 ROUTE
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found"
  });
});

// ===============================
// GLOBAL ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
  console.error("Server error:", err);

  let statusCode = err.status || err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image size must not exceed 5MB"
        : "Image upload failed";
  }

  if (err instanceof SyntaxError && err.status === 400) {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  if (message === "CORS origin not allowed") {
    statusCode = 403;
  }

  res.status(statusCode).json({
    success: false,
    message
  });
});

// ===============================
// START SERVER
// ===============================

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Craftora server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

if (require.main === module && !process.env.VERCEL) {
  startServer();
}

module.exports = app;
