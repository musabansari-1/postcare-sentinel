const { prisma } = require("../prisma");

async function generateAdaptiveCarePlan(patientId) {

  const calls = await prisma.callRecord.findMany({
    where: { patientId },
    orderBy: { createdAt: "desc" },
    take: 3
  });

  if (calls.length === 0) return "Continue routine monitoring.";

  const latest = calls[0];
  const actions = [];
  let parsedDrivers = [];

  try {
    parsedDrivers = Array.isArray(latest.riskDrivers)
      ? latest.riskDrivers
      : JSON.parse(latest.riskDrivers || "[]");
  } catch {
    parsedDrivers = [];
  }

  const driverText = parsedDrivers.map((item) => String(item).toLowerCase()).join(" ");

  // Trend detection
  if (calls.length === 3) {
    const worsening =
      calls[0].riskScore > calls[1].riskScore &&
      calls[1].riskScore > calls[2].riskScore;

    if (worsening) {
      actions.push("Patient risk trending upward. Recommend urgent clinical review.");
    }
  }

  // Symptom-based actions
  if (driverText.includes("chest pain")) {
    actions.push("Schedule immediate cardiology consultation.");
  }

  if (driverText.includes("shortness of breath") || driverText.includes("breathlessness")) {
    actions.push("Monitor respiratory symptoms and consider pulmonary evaluation.");
  }

  if (driverText.includes("missed medication") || driverText.includes("medication")) {
    actions.push("Reinforce medication adherence and provide reminders.");
  }


  if (latest.riskScore > 80) {
    actions.push("High readmission risk detected. Escalate to physician review.");
  }

  if (actions.length === 0) {
    actions.push("Patient stable. Continue scheduled monitoring.");
  }

  return actions.join(" ");
}

module.exports = { generateAdaptiveCarePlan };
