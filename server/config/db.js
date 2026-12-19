
const mongoose = require("mongoose");

let cached = global._craftoraMongoose;
if (!cached) {
  cached = global._craftoraMongoose = { conn: null, promise: null };
}

const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from environment variables");
  }

  if (!cached.promise) {
    console.log("Connecting to MongoDB...");
    cached.promise = mongoose
      .connect(process.env.MONGO_URI, {
        bufferCommands: false
      })
      .then((m) => {
        console.log("MongoDB connected successfully!");
        console.log("Database:", m.connection.name);
        return m;
      })
      .catch((error) => {
        cached.promise = null;
        console.error("MongoDB connection failed:", error.message);
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};

module.exports = connectDB;
