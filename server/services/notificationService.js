
const Notification = require("../models/notificationModel");

// REUSABLE FUNCTION TO CREATE NOTIFICATIONS
const createNotification = async ({
  recipient,
  title,
  message,
  type = "system",
  relatedOrder = null
}) => {
  try {
    if (!recipient || !title || !message) {
      throw new Error("Recipient, title and message are required");
    }

    const notification = await Notification.create({
      recipient,
      title,
      message,
      type,
      relatedOrder
    });

    return notification;
  } catch (error) {
    // Log notification errors without hiding the main operation's result
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

module.exports = createNotification;
