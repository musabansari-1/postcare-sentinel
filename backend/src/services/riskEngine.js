const { prisma } = require("../prisma");

async function scheduleNextCall(patientId, riskScore) {

  let hoursUntilNextCall;

  // High risk → call sooner
  if (riskScore >= 70) {
    hoursUntilNextCall = 12;
  }

  // Medium risk
  else if (riskScore >= 40) {
    hoursUntilNextCall = 24;
  }

  // Low risk
  else {
    hoursUntilNextCall = 48;
  }

  const scheduledFor = new Date(
    Date.now() + hoursUntilNextCall * 60 * 60 * 1000
  );

  const schedule = await prisma.callSchedule.create({
    data: {
      patientId,
      scheduledFor
    }
  });

  console.log(
    `Next call scheduled for patient ${patientId} at ${scheduledFor}`
  );

  return schedule;
}

module.exports = { scheduleNextCall };
