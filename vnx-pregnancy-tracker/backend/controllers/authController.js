const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Patient = require("../models/Patient");
const { signToken } = require("../utils/tokens");
const { stripUnsafeFields } = require("../utils/safeUser");

const verifyPasswordAndMigrate = async (inputPassword, userDoc) => {
  if (!userDoc || !userDoc.password) return false;

  const stored = userDoc.password;
  const isBcrypt = typeof stored === "string" && stored.startsWith("$2");

  if (isBcrypt) {
    return bcrypt.compare(inputPassword, stored);
  }

  if (inputPassword === stored) {
    userDoc.password = await bcrypt.hash(inputPassword, 10);
    await userDoc.save();
    return true;
  }

  return false;
};

const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: "Email, password and role are required" });
    }

    if (role === "doctor" || role === "admin") {
      const account = await User.findOne({ email, role });
      const isMatch = await verifyPasswordAndMigrate(password, account);

      if (!account || !isMatch) {
        return res.status(401).json({ success: false, message: `Invalid ${role} credentials` });
      }

      const user = stripUnsafeFields(account);
      user.id = account._id;

      return res.status(200).json({
        success: true,
        token: signToken(account),
        role: account.role,
        user,
      });
    }

    if (role === "patient") {
      const patient = await Patient.findOne({ email });
      const isMatch = await verifyPasswordAndMigrate(password, patient);

      if (!patient || !isMatch) {
        return res.status(401).json({ success: false, message: "Invalid patient credentials" });
      }

      return res.status(200).json({
        success: true,
        token: signToken({ id: patient._id, role: "patient", email: patient.email }),
        role: "patient",
        user: {
          id: patient._id,
          name: patient.name,
          email: patient.email,
          role: "patient",
          age: patient.age,
          pregnancyStartDate: patient.pregnancyStartDate,
          gestationalWeek: patient.gestationalWeek,
          contactPhone: patient.contactPhone,
          husbandName: patient.husbandName,
          husbandPhone: patient.husbandPhone,
          riskStatus: patient.riskStatus,
          doctorId: patient.doctorId,
        },
      });
    }

    return res.status(400).json({ success: false, message: "Invalid role selected" });
  } catch (error) {
    return next(error);
  }
};

const createDoctorByAdmin = async (req, res, next) => {
  try {
    const { name, email, password, specialty, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "Doctor already exists" });
    }

    const doctor = await User.create({
      name,
      email,
      password,
      role: "doctor",
      specialty,
      phone,
    });

    return res.status(201).json({
      success: true,
      message: "Doctor created successfully",
      doctor: stripUnsafeFields(doctor),
    });
  } catch (error) {
    return next(error);
  }
};

const createPatientByDoctor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      age,
      pregnancyStartDate,
      phone,
      notes,
    } = req.body;

    if (!name || !email || !password || !pregnancyStartDate) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and pregnancyStartDate are required",
      });
    }

    const doctor = await User.findById(req.user.id);
    if (!doctor || doctor.role !== "doctor") {
      return res.status(403).json({ success: false, message: "Only doctors can create patients" });
    }

    const existing = await Patient.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: "Patient already exists" });
    }

    const patient = await Patient.create({
      name,
      email,
      password,
      age,
      pregnancyStartDate,
      contactPhone: phone,
      medicalNotes: notes,
      doctorId: doctor._id,
      riskStatus: "normal",
      gestationalWeek: 1,
    });

    return res.status(201).json({
      success: true,
      message: "Patient created successfully",
      patient: stripUnsafeFields(patient),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  login,
  createDoctorByAdmin,
  createPatientByDoctor,
};
