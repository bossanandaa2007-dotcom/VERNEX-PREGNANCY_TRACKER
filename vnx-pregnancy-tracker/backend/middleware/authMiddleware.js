const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Patient = require("../models/Patient");
const { getJwtSecret } = require("../utils/tokens");

const isSameId = (a, b) => String(a || "") === String(b || "");

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    req.user = {
      id: String(decoded.id),
      role: decoded.role,
      email: decoded.email,
    };
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }
  return next();
};

const requireSelfParam = (paramName) => (req, res, next) => {
  if (!isSameId(req.params[paramName], req.user?.id)) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }
  return next();
};

const canAccessPatient = async (user, patientId) => {
  if (!user || !mongoose.Types.ObjectId.isValid(String(patientId || ""))) {
    return false;
  }

  if (user.role === "admin") return true;
  if (user.role === "patient") return isSameId(user.id, patientId);
  if (user.role === "doctor") {
    const patient = await Patient.findOne({ _id: patientId, doctorId: user.id }).select("_id").lean();
    return Boolean(patient);
  }

  return false;
};

const requirePatientAccess = (source = "params", field = "patientId") => async (req, res, next) => {
  try {
    const patientId = source === "body" ? req.body[field] : req.params[field];
    if (!(await canAccessPatient(req.user, patientId))) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  protect,
  requireRole,
  requireSelfParam,
  canAccessPatient,
  requirePatientAccess,
};
