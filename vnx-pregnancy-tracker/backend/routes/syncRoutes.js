const express = require("express");
const mongoose = require("mongoose");

const { syncWearableMetric } = require("../services/syncService");
const { protect, requirePatientAccess } = require("../middleware/authMiddleware");
const { validateBody } = require("../middleware/validate");
const { trackerBodies } = require("../validation/schemas");

const router = express.Router();
router.use(protect);

const parseSyncPayload = (body) => {
  const { patientId, value, recordedAt, source = "", device = "" } = body;
  const numericValue = Number(value);
  const parsedRecordedAt = recordedAt ? new Date(recordedAt) : new Date();

  if (!mongoose.Types.ObjectId.isValid(patientId)) {
    return { error: "Invalid patientId" };
  }

  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return { error: "Invalid value" };
  }

  if (Number.isNaN(parsedRecordedAt.getTime())) {
    return { error: "Invalid recordedAt" };
  }

  return {
    payload: {
      patientId,
      value: numericValue,
      recordedAt: parsedRecordedAt,
      source,
      device,
    },
  };
};

const createSyncHandler = (metric) => async (req, res) => {
  try {
    const { error, payload } = parseSyncPayload(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    await syncWearableMetric(metric, payload);

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error(`Sync ${metric} error:`, error);
    return res.status(500).json({
      success: false,
      message: `Failed to sync ${metric} data`,
    });
  }
};

router.post("/steps", validateBody(trackerBodies.steps), requirePatientAccess("body"), createSyncHandler("steps"));
router.post("/heartrate", validateBody(trackerBodies.heartrate), requirePatientAccess("body"), createSyncHandler("heartrate"));
router.post("/spo2", validateBody(trackerBodies.spo2), requirePatientAccess("body"), createSyncHandler("spo2"));
router.post("/sleep", validateBody(trackerBodies.sleep), requirePatientAccess("body"), createSyncHandler("sleep"));
router.post("/water", validateBody(trackerBodies.water), requirePatientAccess("body"), createSyncHandler("water"));
router.post("/weight", validateBody(trackerBodies.weight), requirePatientAccess("body"), createSyncHandler("weight"));
router.post("/calories", validateBody(trackerBodies.calories), requirePatientAccess("body"), createSyncHandler("calories"));

module.exports = router;
