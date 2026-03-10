const { prisma } = require("../prisma");

async function calculateRecoveryTrend(patientId) {

console.log('prisma', prisma.callRecord);

  const records = await prisma.callRecord.findMany({
    where: { patientId },
    orderBy: { createdAt: "asc" }
  });

  // if there is only 0 or 1 call, trend cannot be calculated
  if (records.length < 2) {
    return 50; // neutral baseline
  }

  let trendScore = 50;

  for (let i = 1; i < records.length; i++) {

    const previous = records[i - 1];
    const current = records[i];

    const previousRisk = previous.readmissionRiskProbability || 0;
    const currentRisk = current.readmissionRiskProbability || 0;

    const difference = previousRisk - currentRisk;

    trendScore += difference * 0.5;
  }

  // clamp value between 0 and 100
  trendScore = Math.max(0, Math.min(100, trendScore));

  return Math.round(trendScore);
}

module.exports = {
  calculateRecoveryTrend
};
