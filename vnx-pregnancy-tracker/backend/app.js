const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const diaryRoutes = require("./routes/diaryRoutes");
const pregnancyRoutes = require("./routes/pregnancyRoutes");
const messageRoutes = require("./routes/messageRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const syncRoutes = require("./routes/syncRoutes");
const deviceRoutes = require("./routes/deviceRoutes");
const trackerRoutes = require("./routes/trackerRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
const DEV_CORS_ORIGINS = [
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

const parseCorsCredentials = () => String(process.env.CORS_CREDENTIALS || "true").toLowerCase() === "true";

const parseCorsOrigins = (credentialsEnabled) => {
  const configured = String(process.env.CLIENT_ORIGIN || process.env.CORS_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (configured.length > 0) {
    return [...new Set([...configured, ...DEV_CORS_ORIGINS])];
  }

  return credentialsEnabled ? DEV_CORS_ORIGINS : "*";
};

const corsCredentials = parseCorsCredentials();
const corsOrigins = parseCorsOrigins(corsCredentials);

app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.RATE_LIMIT_MAX || 300),
    standardHeaders: true,
    legacyHeaders: false,
  })
);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (corsOrigins === "*" || corsOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: corsCredentials,
  })
);
app.use(express.json({ limit: "5mb" }));

app.get("/", (req, res) => {
  res.status(200).send("OK");
});

app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/diary", diaryRoutes);
app.use("/api/pregnancy", pregnancyRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/trackers", trackerRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/sync", syncRoutes);
app.use("/api/devices", deviceRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
