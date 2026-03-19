const cron = require("node-cron");
const axios = require("axios");
const { makeCall } = require("./makeCall");
const { prisma } = require("../prisma");

async function triggerBolnaCall(patientId) {
  const patient = await prisma.patient.findUnique({
    where: { id: patientId }
  });

  if (!patient) return;

  console.log("Calling:", patient.name);

//   await axios.post("https://your-bolna-call-endpoint.com", {
//     phone: patient.phone,
//     patientId: patient.id
//   });
    await makeCall(patient.id, patient.phone);
}

cron.schedule("*/1 * * * *", async () => {
    // console.log("Running scheduled task to check for due calls...");
  const now = new Date();

  const dueCalls = await prisma.callSchedule.findMany({
    where: {
      status: "Scheduled",
      scheduledFor: { lte: now }
    }
  });

  for (const call of dueCalls) {
    await triggerBolnaCall(call.patientId);

    await prisma.callSchedule.update({
      where: { id: call.id },
      data: { status: "Completed" }
    });
  }
});
