require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Patient = require("../models/Patient");

const demo = {
  admin: {
    name: "Demo Admin",
    email: "admin@vernex.test",
    password: "Admin@123",
    role: "admin",
  },
  doctor: {
    name: "Dr. Asha Raman",
    email: "doctor@vernex.test",
    password: "Doctor@123",
    role: "doctor",
    specialty: "Obstetrics",
    phone: "+91 90000 00001",
    qualification: "MBBS, MD",
    experience: "8 years",
    hospital: "Vernex MomCare Clinic",
    location: "Chennai",
  },
  patient: {
    name: "Priya Sharma",
    email: "patient@vernex.test",
    password: "Patient@123",
    age: 29,
    pregnancyStartDate: new Date(Date.now() - 14 * 7 * 24 * 60 * 60 * 1000),
    gestationalWeek: 15,
    contactPhone: "+91 90000 00002",
    husbandName: "Arjun Sharma",
    husbandPhone: "+91 90000 00003",
    riskStatus: "normal",
  },
};

const hash = (password) => bcrypt.hash(password, 10);

const upsertUser = async (account) => {
  const password = await hash(account.password);
  return User.findOneAndUpdate(
    { email: account.email },
    { ...account, password },
    { new: true, upsert: true, runValidators: true }
  );
};

const upsertPatient = async (patient, doctorId) => {
  const password = await hash(patient.password);
  return Patient.findOneAndUpdate(
    { email: patient.email },
    { ...patient, password, doctorId },
    { new: true, upsert: true, runValidators: true }
  );
};

const main = async () => {
  await connectDB();

  await upsertUser(demo.admin);
  const doctor = await upsertUser(demo.doctor);
  await upsertPatient(demo.patient, doctor._id);

  console.log("Demo accounts ready:");
  console.log(`Admin   | ${demo.admin.email} | ${demo.admin.password}`);
  console.log(`Doctor  | ${demo.doctor.email} | ${demo.doctor.password}`);
  console.log(`Patient | ${demo.patient.email} | ${demo.patient.password}`);
  process.exit(0);
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
