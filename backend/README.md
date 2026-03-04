# Backend (Express + Prisma + SQLite)

## Quick start

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Server: `http://localhost:5001`

If port `5001` is in use:

```bash
PORT=5012 npm run dev
```

## Stack

- Express (HTTP API)
- Prisma ORM v7 (new architecture)
- SQLite

## Endpoints

- `GET /health`
- `GET /api/patients`
- `GET /api/patients/:id`
- `POST /api/patients`
- `PATCH /api/patients/:id`
- `DELETE /api/patients/:id`

### `POST /api/patients` JSON body

```json
{
  "name": "Jane Doe",
  "phone": "+1-555-0101",
  "dischargeDate": "2026-03-04T10:00:00.000Z",
  "callStatus": "Pending",
  "riskScore": 4,
  "riskCategory": "Medium",
  "transcript": "Follow-up call transcript..."
}
```