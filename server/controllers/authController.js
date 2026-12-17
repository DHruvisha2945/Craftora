const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const createNotification = require("../services/notificationService");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// REGISTER USER
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields"
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    const userRole = role || "customer";

    if (!["customer", "artisan"].includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration role"
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: userRole,
      artisanStatus: userRole === "artisan" ? "pending" : "not_required"
    });

    // Notify admins on new artisan registration & welcome new users
    if (userRole === "artisan") {
      const admins = await User.find({ role: "admin" }).select("_id");
      await Promise.allSettled([
        ...admins.map((admin) =>
          createNotification({
            recipient: admin._id,
            title: "New Artisan Application",
            message: `${newUser.name} (${newUser.email}) applied to join Craftora as an artisan.`,
            type: "artisan"
          })
        ),
        createNotification({
          recipient: newUser._id,
          title: "Artisan Application Received",
          message:
            "Your artisan registration has been submitted and is awaiting admin approval.",
          type: "artisan"
        })
      ]);
    } else {
      await createNotification({
        recipient: newUser._id,
        title: "Welcome to Craftora",
        message: "Thank you for joining Craftora. Explore authentic Indian handmade crafts.",
        type: "system"
      });
    }

    let token = null;
    if (process.env.JWT_SECRET) {
      token = jwt.sign(
        {
          userId: newUser._id,
          role: newUser.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
    }

    return res.status(201).json({
      success: true,
      message:
        userRole === "artisan"
          ? "Artisan application submitted! Awaiting admin approval."
          : "Registration successful!",
      token,
      user: {
        id: newUser._id,
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        artisanStatus: newUser.artisanStatus
      }
    });
  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password"
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT secret is not configured"
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        artisanStatus: user.artisanStatus
      }
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

// GET CURRENT LOGGED-IN USER
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Get Current User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user"
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser
};
