const NewsletterSubscriber = require("../models/newsletterModel");
const ContactMessage = require("../models/contactModel");
const User = require("../models/userModel");
const createNotification = require("../services/notificationService");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// NEWSLETTER SUBSCRIPTION
const subscribeNewsletter = async (req, res) => {
  try {
    const { email, source = "footer" } = req.body;

    if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await NewsletterSubscriber.findOne({
      email: normalizedEmail
    });

    if (existing && existing.status === "subscribed") {
      return res.status(200).json({
        success: true,
        alreadySubscribed: true,
        message: "You are already subscribed to Craftora dispatches."
      });
    }

    await NewsletterSubscriber.findOneAndUpdate(
      { email: normalizedEmail },
      { status: "subscribed", source: String(source || "footer").trim() },
      { upsert: true, new: true }
    );

    return res.status(201).json({
      success: true,
      message: "Welcome to Craftora's journal! You are subscribed."
    });
  } catch (error) {
    console.error("Newsletter subscription error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to complete subscription right now"
    });
  }
};

// CONTACT FORM SUBMISSION
const submitContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof email !== "string" ||
      !EMAIL_REGEX.test(email.trim().toLowerCase()) ||
      typeof subject !== "string" ||
      subject.trim().length < 3 ||
      typeof message !== "string" ||
      message.trim().length < 10
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all fields (message at least 10 characters)"
      });
    }

    const saved = await ContactMessage.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim()
    });

    const admins = await User.find({ role: "admin" }).select("_id");
    await Promise.allSettled(
      admins.map((admin) =>
        createNotification({
          recipient: admin._id,
          title: "New Contact Inquiry",
          message: `${saved.name} (${saved.email}) sent a message: "${saved.subject}"`,
          type: "system"
        })
      )
    );

    return res.status(201).json({
      success: true,
      message: "Thank you for reaching out. Our team has received your message.",
      contactId: saved._id
    });
  } catch (error) {
    console.error("Contact submission error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to send your message right now"
    });
  }
};

module.exports = {
  subscribeNewsletter,
  submitContactMessage
};
