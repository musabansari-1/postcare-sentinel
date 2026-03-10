const express = require('express');
const { prisma } = require('./prisma');
const { generateInitialSchedule } = require('./utils/generateSchedule');
const {handleCallWebhook} = require('./controllers/webHookController');
const { makeCall } = require('./utils/makeCall');
const cors = require('cors');
const scheduleCalls = require('./utils/scheduler');

const app = express();
const PORT = process.env.PORT || 5000;

function getRiskBand(score) {
  if (typeof score !== 'number') return 'Unknown';
  if (score >= 70) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}

function buildRiskTimeline(callRecords) {
  if (!Array.isArray(callRecords) || callRecords.length === 0) {
    return {
      points: [],
      summary: {
        totalCalls: 0,
        trendDirection: 'insufficient_data',
        latestRiskScore: null,
        firstRiskScore: null,
        absoluteChange: null,
        avgRiskScore: null,
        minRiskScore: null,
        maxRiskScore: null,
      },
    };
  }

  const points = callRecords.map((record, index) => ({
    index: index + 1,
    timestamp: record.createdAt,
    riskScore: record.riskScore,
    readmissionRiskProbability: record.readmissionRiskProbability,
    trajectoryFlag: record.trajectoryFlag,
    sentiment: record.sentiment,
    riskBand: getRiskBand(record.riskScore),
  }));

  const firstRiskScore = points[0].riskScore;
  const latestRiskScore = points[points.length - 1].riskScore;
  const absoluteChange = latestRiskScore - firstRiskScore;

  let trendDirection = 'stable';
  if (absoluteChange >= 5) trendDirection = 'worsening';
  if (absoluteChange <= -5) trendDirection = 'improving';

  const riskValues = points.map((point) => point.riskScore);
  const totalRisk = riskValues.reduce((sum, value) => sum + value, 0);

  return {
    points,
    summary: {
      totalCalls: points.length,
      trendDirection,
      latestRiskScore,
      firstRiskScore,
      absoluteChange,
      avgRiskScore: Number((totalRisk / points.length).toFixed(2)),
      minRiskScore: Math.min(...riskValues),
      maxRiskScore: Math.max(...riskValues),
    },
  };
}

app.use(cors());

app.use(express.json());


app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/patients', async (_req, res, next) => {
  try {
    const patients = await prisma.patient.findMany({
      orderBy: { id: 'desc' },
    });
    res.json(patients);
  } catch (error) {
    next(error);
  }
});

app.get('/api/patients/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'invalid patient id' });
    }

    const patient = await prisma.patient.findUnique({
      where: { id: Number(id) },
      include: {
        callRecords: {
          orderBy: { createdAt: 'desc' },
        },
        schedules: {
          orderBy: { scheduledFor: 'asc' },
        },
        carePlans: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!patient) {
      return res.status(404).json({ error: 'patient not found' });
    }

    const sortedCallRecords = [...patient.callRecords].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const riskTimeline = buildRiskTimeline(sortedCallRecords);
    const latestCarePlanRecord = patient.carePlans?.[0] ?? null;
    const carePlan = latestCarePlanRecord
      ? {
          id: latestCarePlanRecord.id,
          summary: latestCarePlanRecord.plan,
          generatedAt: latestCarePlanRecord.createdAt,
          recommendations: [],
        }
      : null;
    const carePlanHistory = (patient.carePlans ?? []).map((plan) => ({
      id: plan.id,
      summary: plan.plan,
      generatedAt: plan.createdAt,
    }));

    res.json({
      ...patient,
      riskTimeline,
      carePlan,
      carePlanHistory,
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/patients/:id/care-plan', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'invalid patient id' });
    }

    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        carePlans: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!patient) {
      return res.status(404).json({ error: 'patient not found' });
    }

    const latestCarePlanRecord = patient.carePlans?.[0] ?? null;
    const carePlan = latestCarePlanRecord
      ? {
          id: latestCarePlanRecord.id,
          summary: latestCarePlanRecord.plan,
          generatedAt: latestCarePlanRecord.createdAt,
          recommendations: [],
        }
      : null;
    const carePlanHistory = (patient.carePlans ?? []).map((plan) => ({
      id: plan.id,
      summary: plan.plan,
      generatedAt: plan.createdAt,
    }));

    res.json({
      patient: {
        id: patient.id,
        name: patient.name,
        primaryDiagnosis: patient.primaryDiagnosis,
      },
      carePlan,
      carePlanHistory,
    });
  } catch (error) {
    next(error);
  }
});

app.get('/api/patients/:id/risk-timeline', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'invalid patient id' });
    }

    const patient = await prisma.patient.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!patient) {
      return res.status(404).json({ error: 'patient not found' });
    }

    const requestedLimit = Number(req.query.limit);
    const hasLimit = Number.isInteger(requestedLimit) && requestedLimit > 0;
    const limit = hasLimit ? Math.min(requestedLimit, 365) : 120;

    const latestFirst = await prisma.callRecord.findMany({
      where: { patientId: id },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    const callRecords = latestFirst.reverse();
    const riskTimeline = buildRiskTimeline(callRecords);

    res.json({
      patient,
      riskTimeline,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/patients", async (req, res) => {
  const { name, phone, primaryDiagnosis, age } = req.body;

  console.log(req.body);

  const patient = await prisma.patient.create({
    data: {
      name,
      phone,
      primaryDiagnosis,
      age: Number(age)
    }
  });

  const scheduledDate = generateInitialSchedule(primaryDiagnosis);

    await prisma.callSchedule.create({
      data: {
        patientId: patient.id,
        scheduledFor: scheduledDate
      }
    });
  

  res.json({ patient });
});

app.patch('/api/patients/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'invalid patient id' });
    }

    const { name, phone, dischargeDate, callStatus, riskScore, riskCategory, transcript } = req.body ?? {};
    const data = {};

    if (name !== undefined) data.name = name;
    if (phone !== undefined) data.phone = phone;
    if (dischargeDate !== undefined) {
      const parsedDate = new Date(dischargeDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ error: 'invalid dischargeDate' });
      }
      data.dischargeDate = parsedDate;
    }
    if (callStatus !== undefined) data.callStatus = callStatus;
    if (riskScore !== undefined) data.riskScore = riskScore;
    if (riskCategory !== undefined) data.riskCategory = riskCategory;
    if (transcript !== undefined) data.transcript = transcript;

    const updated = await prisma.patient.update({
      where: { id },
      data,
    });

    res.json(updated);
  } catch (error) {
    if (error && error.code === 'P2025') {
      return res.status(404).json({ error: 'patient not found' });
    }
    next(error);
  }
});

app.post('/api/patients/:id/trigger-call', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'invalid patient id' });
    }

    const patient = await prisma.patient.findUnique({ where: { id } });

    if (!patient) {
      return res.status(404).json({ error: 'patient not found' });
    }

    await makeCall(patient.id);

    return res.json({
      success: true,
      message: `Manual call triggered for ${patient.name}`,
    });
  } catch (error) {
    return next(error);
  }
});


app.use('/webhook/call', handleCallWebhook);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

async function start() {
  await prisma.$connect();

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${server.address().port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      try {
        await prisma.$disconnect();
      } catch (error) {
        console.error('Shutdown error:', error);
      } finally {
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((error) => {
  console.error('Failed to start app:', error);
  process.exit(1);
});
