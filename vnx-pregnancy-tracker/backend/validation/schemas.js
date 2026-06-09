const mongoose = require("mongoose");
const { z } = require("zod");

const objectId = z
  .string()
  .trim()
  .refine((value) => mongoose.Types.ObjectId.isValid(value), "Invalid ObjectId");

const optionalTrimmed = (max = 120) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal("").transform(() => undefined));

const requiredText = (field, max = 120) =>
  z.string().trim().min(1, `${field} is required`).max(max);

const phone = z
  .string()
  .trim()
  .regex(/^[+]?[\d\s().-]{7,20}$/, "Invalid phone number");

const optionalPhone = phone.optional().or(z.literal("").transform(() => undefined));

const validDateString = z.string().trim().refine((value) => {
  const date = new Date(value);
  return Boolean(value) && !Number.isNaN(date.getTime());
}, "Invalid date");

const role = z.enum(["admin", "doctor", "patient"]);

const loginBody = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role,
});

const createDoctorBody = z.object({
  name: requiredText("Name"),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  specialty: requiredText("Specialty"),
  phone: optionalPhone,
});

const updateDoctorBody = z.object({
  name: requiredText("Name").optional(),
  email: z.string().trim().email().optional(),
  specialty: requiredText("Specialty").optional(),
  phone: optionalPhone,
  qualification: optionalTrimmed(120),
  experience: optionalTrimmed(80),
  hospital: optionalTrimmed(160),
  location: optionalTrimmed(160),
});

const createPatientBody = z.object({
  name: requiredText("Name"),
  email: z.string().trim().email(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  age: z.coerce.number().int().min(12).max(60),
  pregnancyStartDate: validDateString,
  phone,
  notes: optionalTrimmed(1000),
});

const updatePatientBody = z.object({
  name: requiredText("Name").optional(),
  email: z.string().trim().email().optional(),
  age: z.coerce.number().int().min(12).max(60).optional(),
  contactPhone: optionalPhone,
  pregnancyStartDate: validDateString.optional(),
  husbandName: optionalTrimmed(120),
  husbandPhone: optionalPhone,
});

const patientIdParams = z.object({ patientId: objectId });
const doctorIdParams = z.object({ doctorId: objectId });
const doctorPatientParams = z.object({ doctorId: objectId, patientId: objectId });
const appointmentIdParams = z.object({ appointmentId: objectId });
const emailParams = z.object({ email: z.string().trim().email() });

const appointmentCreateBody = z.object({
  patientId: objectId.optional(),
  doctorId: objectId.optional(),
  date: validDateString,
  time: z
    .string()
    .trim()
    .min(1, "Time is required")
    .max(20)
    .regex(/^([01]?\d|2[0-3]):[0-5]\d$|^[\w\s:.-]{1,20}$/, "Invalid time"),
  notes: optionalTrimmed(500),
  reason: optionalTrimmed(500),
});

const appointmentStatusBody = z.object({
  status: z.enum(["pending", "approved", "rejected", "completed"]),
});

const trackerBase = {
  patientId: objectId,
  recordedAt: validDateString.optional(),
  source: optionalTrimmed(80),
  device: optionalTrimmed(80),
  unit: optionalTrimmed(20),
};

const trackerValue = (min, max, label) =>
  z.coerce.number().min(min, `${label} is too low`).max(max, `${label} is too high`);

const trackerBodies = {
  steps: z.object({ ...trackerBase, value: trackerValue(0, 100000, "Steps") }),
  heartrate: z.object({ ...trackerBase, value: trackerValue(35, 220, "Heart rate") }),
  spo2: z.object({ ...trackerBase, value: trackerValue(50, 100, "SpO2") }),
  water: z.object({ ...trackerBase, value: trackerValue(0, 15000, "Water") }),
  weight: z.object({ ...trackerBase, value: trackerValue(25, 250, "Weight") }),
  calories: z.object({ ...trackerBase, value: trackerValue(0, 10000, "Calories") }),
  sleep: z.object({
    ...trackerBase,
    value: trackerValue(0, 24, "Sleep"),
    duration: trackerValue(0, 24, "Sleep duration").optional(),
    startTime: validDateString.optional(),
    endTime: validDateString.optional(),
  }),
};

const messageSendBody = z.object({
  senderId: objectId.optional(),
  receiverId: objectId,
  content: z.string().trim().min(1, "Message content is required").max(2000),
});

const messageThreadQuery = z.object({
  userId: objectId,
  peerId: objectId,
});

const userIdParams = z.object({ userId: objectId });

const aiChatBody = z.object({
  userId: objectId.optional(),
  sessionId: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1, "Message is required").max(2000),
});

const aiHistoryQuery = z.object({
  userId: objectId.optional(),
  sessionId: z.string().trim().min(1).max(120),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

const aiSessionsQuery = z.object({
  userId: objectId.optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

const aiSessionBody = z.object({
  userId: objectId.optional(),
  title: optionalTrimmed(120),
});

const aiSessionParams = z.object({ id: z.string().trim().min(1).max(120) });
const aiRenameBody = z.object({ title: requiredText("Title", 120) });

const deviceConnectBody = z.object({
  patientId: objectId,
  deviceName: requiredText("Device name", 80),
  sourceApp: requiredText("Source app", 80),
  connectedAt: validDateString.optional(),
  lastSync: validDateString.optional(),
});

module.exports = {
  objectId,
  loginBody,
  createDoctorBody,
  updateDoctorBody,
  createPatientBody,
  updatePatientBody,
  patientIdParams,
  doctorIdParams,
  doctorPatientParams,
  appointmentIdParams,
  emailParams,
  appointmentCreateBody,
  appointmentStatusBody,
  trackerBodies,
  messageSendBody,
  messageThreadQuery,
  userIdParams,
  aiChatBody,
  aiHistoryQuery,
  aiSessionsQuery,
  aiSessionBody,
  aiSessionParams,
  aiRenameBody,
  deviceConnectBody,
};
