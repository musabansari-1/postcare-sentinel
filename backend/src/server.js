const express = require('express');
const { AppDataSource } = require('./db');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

async function start() {
  await AppDataSource.initialize();
  const todoRepo = AppDataSource.getRepository('Todo');

  //Routes 

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  });

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start app:', error);
  process.exit(1);
});
