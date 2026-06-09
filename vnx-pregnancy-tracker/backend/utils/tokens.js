const jwt = require("jsonwebtoken");

const getJwtSecret = () => {
  const secret = String(process.env.JWT_SECRET || "").trim();
  if (!secret) {
    throw new Error("JWT_SECRET is required");
  }
  return secret;
};

const signToken = (user) =>
  jwt.sign(
    {
      id: String(user.id || user._id),
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

module.exports = {
  getJwtSecret,
  signToken,
};
