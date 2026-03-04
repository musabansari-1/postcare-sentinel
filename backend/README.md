# Backend (Express + SQLite with TypeORM)

## Quick start

```bash
cd backend
npm install
npm run dev
```

Server: `http://localhost:3000`

If port `3000` is in use:

```bash
PORT=3012 npm run dev
```

## Stack

- Express (HTTP API)
- TypeORM (ORM)
- `sql.js` (SQLite engine, no native build tools)

## Endpoints

- `GET /health`
- `GET /api/todos`
- `POST /api/todos` with JSON body: `{ "title": "Learn Express" }`
- `PATCH /api/todos/:id` with optional JSON body: `{ "done": true }`
- `DELETE /api/todos/:id`
