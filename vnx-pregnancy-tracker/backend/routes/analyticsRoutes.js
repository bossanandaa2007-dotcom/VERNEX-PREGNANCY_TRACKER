const express = require("express");
const mongoose = require("mongoose");

const {
  getAnalyticsHistoryByPatient,
  getAnalyticsSummaryByPatient,
} = require("../services/analyticsService");
const { protect, requirePatientAccess } = require("../middleware/authMiddleware");
const { validateParams } = require("../middleware/validate");
const { patientIdParams } = require("../validation/schemas");

const router = express.Router();
router.use(protect);

const validatePatientId = (patientId, res) => {
  if (!mongoose.Types.ObjectId.isValid(patientId)) {
    res.status(400).json({
      success: false,
      message: "Invalid patientId",
    });
    return false;
  }

  return true;
};

const createHistoryRouteHandler = (metric) => async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!validatePatientId(patientId, res)) {
      return;
    }

    const history = await getAnalyticsHistoryByPatient(metric, patientId);
    return res.status(200).json(history);
  } catch (error) {
    console.error(`Analytics ${metric} history error:`, error);
    return res.status(500).json({
      success: false,
      message: `Failed to load ${metric} history`,
    });
  }
};

router.get("/summary/:patientId", validateParams(patientIdParams), requirePatientAccess(), async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!validatePatientId(patientId, res)) {
      return;
    }

    const analyticsSummary = await getAnalyticsSummaryByPatient(patientId);

    return res.status(200).json({
      steps: analyticsSummary.latestSteps,
      heartRate: analyticsSummary.latestHeartRate,
      spo2: analyticsSummary.latestSpo2,
      weight: analyticsSummary.latestWeight,
      water: analyticsSummary.latestWater,
      calories: analyticsSummary.latestCalories,
      sleep: analyticsSummary.lastSleepDuration,
    });
  } catch (error) {
    console.error("Analytics summary error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load analytics summary",
    });
  }
});

router.get("/history/steps/:patientId", validateParams(patientIdParams), requirePatientAccess(), createHistoryRouteHandler("steps"));
router.get("/history/heartrate/:patientId", validateParams(patientIdParams), requirePatientAccess(), createHistoryRouteHandler("heartrate"));
router.get("/history/spo2/:patientId", validateParams(patientIdParams), requirePatientAccess(), createHistoryRouteHandler("spo2"));
router.get("/history/sleep/:patientId", validateParams(patientIdParams), requirePatientAccess(), createHistoryRouteHandler("sleep"));
router.get("/history/water/:patientId", validateParams(patientIdParams), requirePatientAccess(), createHistoryRouteHandler("water"));
router.get("/history/weight/:patientId", validateParams(patientIdParams), requirePatientAccess(), createHistoryRouteHandler("weight"));

module.exports = router;
