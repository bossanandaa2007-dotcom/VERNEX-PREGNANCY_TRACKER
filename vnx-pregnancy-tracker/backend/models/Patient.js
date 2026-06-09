const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    age: Number,
    pregnancyStartDate: { type: Date, required: true },
    gestationalWeek: Number,

    contactPhone: String,
    husbandName: String,
    husbandPhone: String,
    medicalNotes: String,

    riskStatus: {
      type: String,
      enum: ["normal", "attention", "high-risk"],
      default: "normal",
    },

    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

patientSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  if (typeof this.password === "string" && this.password.startsWith("$2")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  return next();
});

module.exports = mongoose.model("Patient", patientSchema);
