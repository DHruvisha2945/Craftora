const express = require("express");
const router = express.Router();

const { publicFormRateLimiter } = require("../middleware/securityMiddleware");
const {
  subscribeNewsletter,
  submitContactMessage
} = require("../controllers/publicEngagementController");

router.post("/newsletter/subscribe", publicFormRateLimiter, subscribeNewsletter);
router.post("/contact", publicFormRateLimiter, submitContactMessage);

module.exports = router;
