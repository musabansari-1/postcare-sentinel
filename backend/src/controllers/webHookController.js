const { prisma } = require("../prisma");
const { scheduleNextCall } = require("../services/riskEngine");
const { calculateRecoveryTrend } = require("../services/trendEngine");
const { generateAdaptiveCarePlan } = require("../services/carePlanEngine");

exports.handleCallWebhook = async (req, res) => {

  try {

    const {
      patientId,
      shortnessOfBreath,
      chestPain,
      dizziness,
      missedMedication,
      followUpScheduled,
      feelingScore,

      riskScore,
      readmissionRiskProbability,
      sentiment,
      confidenceScore,
      riskDrivers,
      summary

    } = req.body.extracted_data || {};

    console.log("Received webhook data:", req.body);

    if (req.body.status !== "completed") {
    return res.sendStatus(200);
    }

    if (!patientId) {
      return res.status(400).json({ error: "patientId missing" });
    }



    // calculate recovery trend
    const recoveryTrendScore = await calculateRecoveryTrend(patientId);
    console.log(`Calculated recovery trend score: ${recoveryTrendScore}`);

    // determine trajectory
    let trajectoryFlag = "Stable";

    if (riskScore > 70) {
      trajectoryFlag = "Worsening";
    } else if (riskScore < 30) {
      trajectoryFlag = "Improving";
    }

    const callRecord = await prisma.callRecord.create({
      data: {

        patientId,

        riskScore,
        readmissionRiskProbability,

        sentiment,
        trajectoryFlag,

        recoveryTrendScore,

        confidenceScore,

        riskDrivers: JSON.stringify(riskDrivers),

        summary

      }
    });

    // Generate Adaptive Care Plan
const carePlanText = await generateAdaptiveCarePlan(patientId);

// Store care plan
await prisma.carePlan.create({
  data: {
    patientId,
    plan: carePlanText
  }
});

    // schedule next call automatically
    await scheduleNextCall(patientId, riskScore);

    res.json({
      success: true,
      message: "Call data stored",
      callRecordId: callRecord.id
    });

  } catch (error) {

    console.error("Webhook Error:", error);

    res.status(500).json({
      success: false,
      error: "Webhook processing failed"
    });

  }

};
