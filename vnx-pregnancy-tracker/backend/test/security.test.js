process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret";
process.env.RATE_LIMIT_MAX = process.env.RATE_LIMIT_MAX || "10000";

const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const request = require("supertest");

const app = require("../app");
const User = require("../models/User");
const Patient = require("../models/Patient");
const { signToken } = require("../utils/tokens");

const ids = {
  admin: new mongoose.Types.ObjectId().toString(),
  doctor: new mongoose.Types.ObjectId().toString(),
  patient: new mongoose.Types.ObjectId().toString(),
  otherPatient: new mongoose.Types.ObjectId().toString(),
};

const originalUserFindOne = User.findOne;
const originalPatientFindOne = Patient.findOne;

test.afterEach(() => {
  User.findOne = originalUserFindOne;
  Patient.findOne = originalPatientFindOne;
});

const makeUserDoc = async ({ id = ids.doctor, role = "doctor", email = "doctor@example.com", password = "password123" } = {}) => ({
  _id: id,
  id,
  name: role === "admin" ? "Admin" : "Doctor",
  email,
  role,
  password: await bcrypt.hash(password, 10),
  save: async () => {},
  toObject() {
    return {
      _id: id,
      name: this.name,
      email,
      role,
      password: this.password,
      __v: 0,
    };
  },
});

test("login success returns a token", async () => {
  User.findOne = () => Promise.resolve(makeUserDoc());

  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "doctor@example.com", password: "password123", role: "doctor" })
    .expect(200);

  assert.equal(res.body.success, true);
  assert.equal(typeof res.body.token, "string");
  assert.equal(res.body.role, "doctor");
  assert.equal(res.body.user.password, undefined);
});

test("login failure rejects bad credentials", async () => {
  User.findOne = () => Promise.resolve(makeUserDoc());

  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "doctor@example.com", password: "wrong-password", role: "doctor" })
    .expect(401);

  assert.equal(res.body.success, false);
});

test("protected route without token is rejected", async () => {
  const res = await request(app).get("/api/auth/admin/doctors").expect(401);
  assert.equal(res.body.success, false);
});

test("admin route with patient token is denied", async () => {
  const token = signToken({ id: ids.patient, role: "patient", email: "patient@example.com" });

  const res = await request(app)
    .get("/api/auth/admin/doctors")
    .set("Authorization", `Bearer ${token}`)
    .expect(403);

  assert.equal(res.body.success, false);
});

test("patient cannot access another patient's profile", async () => {
  const token = signToken({ id: ids.patient, role: "patient", email: "patient@example.com" });

  const res = await request(app)
    .get(`/api/auth/patient/${ids.otherPatient}`)
    .set("Authorization", `Bearer ${token}`)
    .expect(403);

  assert.equal(res.body.success, false);
});

test("doctor cannot access an unassigned patient", async () => {
  const token = signToken({ id: ids.doctor, role: "doctor", email: "doctor@example.com" });
  Patient.findOne = () => ({
    select: () => ({
      lean: () => Promise.resolve(null),
    }),
  });

  const res = await request(app)
    .get(`/api/auth/patient/${ids.otherPatient}`)
    .set("Authorization", `Bearer ${token}`)
    .expect(403);

  assert.equal(res.body.success, false);
});

test("validation rejects invalid tracker data", async () => {
  const token = signToken({ id: ids.patient, role: "patient", email: "patient@example.com" });

  const res = await request(app)
    .post("/api/trackers/heartrate")
    .set("Authorization", `Bearer ${token}`)
    .send({ patientId: ids.patient, value: 500 })
    .expect(400);

  assert.equal(res.body.success, false);
  assert.match(res.body.message, /Heart rate/i);
});
