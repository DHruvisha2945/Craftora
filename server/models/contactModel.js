const mongoose = require("mongoose");

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },

    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    status: {
      type: String,
      enum: ["new", "reviewed"],
      default: "new"
    }
  },
  { timestamps: true }
);

const ContactMessage = mongoose.model(
  "ContactMessage",
  contactMessageSchema
);

module.exports = ContactMessage;
