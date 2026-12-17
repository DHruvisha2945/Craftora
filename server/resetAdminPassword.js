
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/userModel");

const resetAdminPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminEmail = "admin@craftora.com";
    const temporaryPassword = "Craftora@Admin123";

    const admin = await User.findOne({
      email: adminEmail.trim().toLowerCase(),
      role: "admin"
    });

    if (!admin) {
      console.log("Admin account not found!");
      return;
    }

    admin.password = await bcrypt.hash(temporaryPassword, 10);

    await admin.save();

    console.log("Admin password reset successfully!");
    console.log("Admin email:", admin.email);
    console.log("Temporary password:", temporaryPassword);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetAdminPassword();
