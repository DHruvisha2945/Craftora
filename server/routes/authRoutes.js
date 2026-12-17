const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getCurrentUser
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { authRateLimiter } = require("../middleware/securityMiddleware");

router.post("/register", authRateLimiter, registerUser);
router.post("/login", authRateLimiter, loginUser);
router.get("/me", protect, getCurrentUser);

module.exports = router;
