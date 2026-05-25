# PostCare Sentinel

A post-discharge patient monitoring and care management system designed to track patient health, assess readmission risk, and optimize care plans through intelligent call scheduling and trend analysis.

## Overview

PostCare Sentinel enables healthcare providers to:
- **Monitor** patient health metrics post-discharge through scheduled check-in calls
- **Assess** readmission risk using predictive analytics and risk scoring
- **Track** patient sentiment and recovery trends over time
- **Manage** personalized care plans based on vulnerability indices
- **Optimize** care delivery through data-driven insights and dashboards

## Project Structure

```
postcare-sentinel/
├── backend/              # Express + Prisma API server
│   ├── src/
│   │   ├── server.js               # Express app & routes
│   │   ├── prisma.js               # Prisma client setup
│   │   ├── controllers/            # Request handlers
│   │   ├── services/               # Business logic (risk, care plan, trend engines)
│   │   └── utils/                  # Helpers (scheduling, webhooks)
│   ├── prisma/
│   │   ├── schema.prisma           # Database schema
│   │   └── migrations/             # Schema migration history
│   └── package.json
│
└── frontend/             # React + Vite + Tailwind UI
    ├── src/
    │   ├── pages/                  # Dashboard, PatientDetails, AddPatient
    │   ├── components/             # Reusable UI components
    │   ├── api/                    # Backend API client
    │   └── utils/                  # Helper functions
    └── package.json
```

## Tech Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: SQLite with Prisma ORM (v7)
- **Key Libraries**:
  - `@prisma/client` - Database access
  - `@prisma/adapter-better-sqlite3` - SQLite adapter
  - `axios` - HTTP client
  - `node-cron` - Task scheduling
  - `cors` - Cross-origin requests

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router v7
- **HTTP Client**: Axios

## Quick Start

### Prerequisites
- Node.js (v16+)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

**Backend Server**: `http://localhost:5000`

To use a different port:
```bash
PORT=5012 npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

**Frontend Dev Server**: `http://localhost:5173`


## Features

### Dashboard
- Real-time patient overview with risk stratification
- Risk badges (Low/Medium/High) for quick assessment
- Call history timeline with trends
- Quick actions for scheduling calls

### Patient Details
- Complete patient profile with demographics
- Call record history with sentiment analysis
- Recovery trend visualization
- Care plan management
- Risk timeline showing progression

### Care Plan Management
- Automated care plan generation based on risk factors
- Risk engine for readmission probability assessment
- Trend analysis to track patient recovery trajectory

### Call Scheduling
- Automatic schedule generation at discharge
- Cron-based call scheduling
- Webhook support for external integrations

## Environment Variables

### Backend (.env)
```env
DATABASE_URL="file:./dev.db"
PORT=5000
NODE_ENV=development
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000
```

## Available Scripts

### Backend
```bash
npm run dev              # Start development server
npm run start            # Start production server
npm run prisma:generate # Generate Prisma client
npm run prisma:migrate  # Run database migrations
```

### Frontend
```bash
npm run dev      # Start Vite dev server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Development

### Adding New Migrations
```bash
cd backend
npm run prisma:migrate
```

### Code Quality
The frontend uses ESLint with React-specific rules. Run linting:
```bash
cd frontend
npm run lint
```

## Project Features

- ✅ Patient demographics and medical history tracking
- ✅ Risk assessment and readmission probability prediction
- ✅ Automated call scheduling with cron jobs
- ✅ Call record documentation and sentiment analysis
- ✅ Recovery trend tracking with visualization
- ✅ Personalized care plan generation
- ✅ RESTful API with comprehensive patient management
- ✅ Responsive React dashboard with Tailwind styling
- ✅ Real-time risk stratification




