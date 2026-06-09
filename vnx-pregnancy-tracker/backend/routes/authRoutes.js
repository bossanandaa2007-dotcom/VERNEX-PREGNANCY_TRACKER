const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Patient = require("../models/Patient");
const { login, createDoctorByAdmin, createPatientByDoctor } = require("../controllers/authController");
const { protect, requireRole, canAccessPatient } = require("../middleware/authMiddleware");
const { validateBody, validateParams } = require("../middleware/validate");
const {
  loginBody,
  createDoctorBody,
  updateDoctorBody,
  createPatientBody,
  updatePatientBody,
  patientIdParams,
  doctorIdParams,
  emailParams,
} = require("../validation/schemas");
const { stripUnsafeFields } = require("../utils/safeUser");

const router = express.Router();
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(String(value || ""));

router.post("/login", validateBody(loginBody), login);

router.post(
  "/admin/create-doctor",
  protect,
  requireRole("admin"),
  validateBody(createDoctorBody),
  createDoctorByAdmin
);

router.get("/admin/doctors", protect, requireRole("admin"), async (req, res, next) => {
  try {
    const doctors = await User.find({ role: "doctor" }).select("-password -__v").lean();
    const doctorsWithCounts = await Promise.all(
      doctors.map(async (doctor) => ({
        _id: doctor._id,
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        specialty: doctor.specialty,
        phone: doctor.phone,
        patientCount: await Patient.countDocuments({ doctorId: doctor._id }),
      }))
    );

    return res.status(200).json({ success: true, doctors: doctorsWithCounts });
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/doctor/create-patient",
  protect,
  requireRole("doctor"),
  validateBody(createPatientBody),
  createPatientByDoctor
);

router.get("/patient/by-email/:email", protect, validateParams(emailParams), async (req, res, next) => {
  try {
    const email = decodeURIComponent(req.params.email);
    const patient = await Patient.findOne({ email })
      .select("-password -__v")
      .populate("doctorId", "name email specialty phone")
      .lean();

    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }

    if (!(await canAccessPatient(req.user, patient._id))) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    return res.status(200).json({ success: true, patient });
  } catch (error) {
    return next(error);
  }
});

router.get("/patient/:patientId", protect, validateParams(patientIdParams), async (req, res, next) => {
  try {
    const { patientId } = req.params;
    if (!isValidObjectId(patientId)) {
      return res.status(400).json({ success: false, message: "Invalid patientId" });
    }

    if (!(await canAccessPatient(req.user, patientId))) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const patient = await Patient.findById(patientId)
      .select("-password -__v")
      .populate("doctorId", "name email specialty phone");

    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }

    return res.status(200).json({ success: true, patient });
  } catch (error) {
    return next(error);
  }
});

router.put(
  "/patient/:patientId",
  protect,
  requireRole("patient"),
  validateParams(patientIdParams),
  validateBody(updatePatientBody),
  async (req, res, next) => {
  try {
    const { patientId } = req.params;
    if (String(patientId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const {
      name,
      email,
      age,
      contactPhone,
      pregnancyStartDate,
      husbandName,
      husbandPhone,
    } = req.body;

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }

    if (typeof email === "string" && email.trim() && email.trim() !== patient.email) {
      const existing = await Patient.findOne({ email: email.trim() });
      if (existing && String(existing._id) !== String(patient._id)) {
        return res.status(400).json({ success: false, message: "Email already in use" });
      }
      patient.email = email.trim();
    }

    if (typeof name === "string" && name.trim()) patient.name = name.trim();
    if (age !== undefined && age !== null && age !== "") {
      const parsedAge = Number(age);
      if (!Number.isNaN(parsedAge)) patient.age = parsedAge;
    }
    if (typeof contactPhone === "string") patient.contactPhone = contactPhone.trim();
    if (typeof husbandName === "string") patient.husbandName = husbandName.trim();
    if (typeof husbandPhone === "string") patient.husbandPhone = husbandPhone.trim();

    if (pregnancyStartDate) {
      const start = new Date(pregnancyStartDate);
      if (!Number.isNaN(start.getTime())) {
        patient.pregnancyStartDate = start;
        const dayMs = 24 * 60 * 60 * 1000;
        const elapsedDays = Math.max(0, Math.floor((Date.now() - start.getTime()) / dayMs));
        patient.gestationalWeek = Math.min(40, Math.max(1, Math.floor(elapsedDays / 7) + 1));
      }
    }

    await patient.save();
    await patient.populate("doctorId", "name email specialty phone");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      patient: stripUnsafeFields(patient),
    });
  } catch (error) {
    return next(error);
  }
  }
);

router.get(
  "/doctor/patients/:doctorId",
  protect,
  requireRole("doctor", "admin"),
  validateParams(doctorIdParams),
  async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    if (!isValidObjectId(doctorId)) {
      return res.status(400).json({ success: false, message: "Invalid doctorId" });
    }

    if (req.user.role === "doctor" && String(doctorId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const patients = await Patient.find({ doctorId }).select("-password -__v").lean();
    return res.status(200).json({ success: true, patients });
  } catch (error) {
    return next(error);
  }
  }
);

router.put(
  "/doctor/:doctorId",
  protect,
  requireRole("doctor"),
  validateParams(doctorIdParams),
  validateBody(updateDoctorBody),
  async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    if (String(doctorId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    const { name, email, specialty, phone, qualification, experience, hospital, location } = req.body;
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    if (typeof email === "string" && email.trim() && email.trim() !== doctor.email) {
      const existing = await User.findOne({ email: email.trim() });
      if (existing && String(existing._id) !== String(doctor._id)) {
        return res.status(400).json({ success: false, message: "Email already in use" });
      }
      doctor.email = email.trim();
    }

    if (typeof name === "string" && name.trim()) doctor.name = name.trim();
    if (typeof specialty === "string") doctor.specialty = specialty.trim();
    if (typeof phone === "string") doctor.phone = phone.trim();
    if (typeof qualification === "string") doctor.qualification = qualification.trim();
    if (typeof experience === "string") doctor.experience = experience.trim();
    if (typeof hospital === "string") doctor.hospital = hospital.trim();
    if (typeof location === "string") doctor.location = location.trim();

    await doctor.save();

    return res.status(200).json({
      success: true,
      message: "Doctor profile updated successfully",
      doctor: stripUnsafeFields(doctor),
    });
  } catch (error) {
    return next(error);
  }
  }
);

router.get("/doctor/:doctorId", protect, validateParams(doctorIdParams), async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    if (!isValidObjectId(doctorId)) {
      return res.status(400).json({ success: false, message: "Invalid doctorId" });
    }

    if (req.user.role === "doctor" && String(doctorId) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: "Forbidden" });
    }

    if (req.user.role === "patient") {
      const patient = await Patient.findById(req.user.id).select("doctorId").lean();
      if (!patient || String(patient.doctorId) !== String(doctorId)) {
        return res.status(403).json({ success: false, message: "Forbidden" });
      }
    }

    const doctor = await User.findById(doctorId).select("-password -__v");
    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    return res.status(200).json({ success: true, doctor });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
