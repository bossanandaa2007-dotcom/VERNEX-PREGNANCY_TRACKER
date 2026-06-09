require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");

const main = async () => {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "").trim();
  const name = String(process.env.ADMIN_NAME || "Admin").trim();

  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before running npm run seed:admin");
  }

  await connectDB();

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = await User.findOneAndUpdate(
    { email },
    {
      name,
      email,
      password: hashedPassword,
      role: "admin",
    },
    { new: true, upsert: true, runValidators: true }
  ).select("-password -__v");

  console.log(`Admin ready: ${admin.email}`);
  process.exit(0);
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
