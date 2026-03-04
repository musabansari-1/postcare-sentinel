const express = require('express');
const { prisma } = require('./prisma');

const app = express();
const PORT = process.env.PORT || 5001;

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

    const patient = await prisma.patient.findUnique({ where: { id } });
    if (!patient) {
      return res.status(404).json({ error: 'patient not found' });
    }

    res.json(patient);
  } catch (error) {
    next(error);
  }
});

app.post('/api/patients', async (req, res, next) => {
  try {
    const { name, phone, dischargeDate, callStatus, riskScore, riskCategory, transcript } = req.body ?? {};

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'name is required' });
    }

    if (!phone || typeof phone !== 'string') {
      return res.status(400).json({ error: 'phone is required' });
    }

    const parsedDate = new Date(dischargeDate);
    if (!dischargeDate || Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'valid dischargeDate is required' });
    }

    const patient = await prisma.patient.create({
      data: {
        name,
        phone,
        dischargeDate: parsedDate,
        callStatus: typeof callStatus === 'string' ? callStatus : undefined,
        riskScore: Number.isInteger(riskScore) ? riskScore : undefined,
        riskCategory: typeof riskCategory === 'string' ? riskCategory : undefined,
        transcript: typeof transcript === 'string' ? transcript : undefined,
      },
    });

    res.status(201).json(patient);
  } catch (error) {
    next(error);
  }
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

app.delete('/api/patients/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'invalid patient id' });
    }

    await prisma.patient.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    if (error && error.code === 'P2025') {
      return res.status(404).json({ error: 'patient not found' });
    }
    next(error);
  }
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

async function start() {
  await prisma.$connect();

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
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