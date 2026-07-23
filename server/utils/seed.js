// Run with: node utils/seed.js
// Creates an initial Admin user if none exists.
const dotenv = require("dotenv");
dotenv.config();
const connectDB = require("../config/db");
const User = require("../models/User");

const run = async () => {
  await connectDB();

  const existing = await User.findOne({ role: "Admin" });
  if (existing) {
    console.log("Admin already exists:", existing.email);
    process.exit(0);
  }

  const admin = await User.create({
    name: "Admin",
    email: "admin@example.com",
    password: "Admin@123",
    role: "Admin",
  });

  console.log("Admin created:", admin.email, "(password: Admin@123)");
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
