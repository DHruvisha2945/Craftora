const mongoose = require("mongoose");

const newsletterSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["subscribed", "unsubscribed"],
      default: "subscribed"
    },

    source: {
      type: String,
      default: "footer",
      trim: true
    }
  },
  { timestamps: true }
);

const NewsletterSubscriber = mongoose.model(
  "NewsletterSubscriber",
  newsletterSchema
);

module.exports = NewsletterSubscriber;
