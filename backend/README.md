# BharatRojgar Portal — Backend REST API (Node.js + MVC + TypeScript)

Production-grade, modular, and strongly-typed backend service for **Sarkari Job Hub / BharatRojgar Portal**. Built using **Node.js**, **Express**, **TypeScript**, and following strict **Model-View-Controller (MVC)** architectural design.

---

## 1. Architecture Overview (MVC Pattern)

```
backend/
├── src/
│   ├── config/             # Environment & server settings
│   │   └── env.config.ts
│   ├── models/             # M: Data entities, repositories & database simulation
│   │   ├── job.model.ts
│   │   ├── state.model.ts
│   │   ├── contact.model.ts
│   │   └── subscription.model.ts
│   ├── views/              # V: Presentation layer & JSON response formatters
│   │   ├── api-response.view.ts
│   │   ├── job.view.ts
│   │   └── state.view.ts
│   ├── controllers/        # C: HTTP request handlers & response dispatchers
│   │   ├── job.controller.ts
│   │   ├── state.controller.ts
│   │   ├── contact.controller.ts
│   │   ├── subscription.controller.ts
│   │   └── health.controller.ts
│   ├── services/           # Business logic & data orchestration layer
│   │   ├── job.service.ts
│   │   ├── state.service.ts
│   │   ├── contact.service.ts
│   │   └── subscription.service.ts
│   ├── routes/             # Express API routing & endpoint definitions
│   │   ├── job.routes.ts
│   │   ├── state.routes.ts
│   │   ├── contact.routes.ts
│   │   ├── subscription.routes.ts
│   │   ├── health.routes.ts
│   │   └── index.ts
│   ├── middlewares/        # Security, logging, and error handling
│   │   ├── error.middleware.ts
│   │   ├── logger.middleware.ts
│   │   └── validate.middleware.ts
│   ├── types/              # Strong TypeScript type definitions
│   │   ├── job.types.ts
│   │   ├── state.types.ts
│   │   └── common.types.ts
│   ├── data/               # In-memory seed datasets (22 Jobs & 36 States)
│   │   ├── seed-jobs.ts
│   │   └── seed-states.ts
│   ├── app.ts              # Express application configuration
│   └── server.ts           # Server bootstrap & graceful shutdown
├── .env                    # Local environment variables
├── .env.example            # Environment template
├── package.json            # Node.js dependencies & scripts
└── tsconfig.json           # Strict TypeScript configuration
```

---

## 2. Getting Started

### Prerequisites
- Node.js `v18+` (Tested on Node `v22.17.1`)
- npm `v9+`

### Installation
From the root workspace directory or inside the `backend` folder:
```bash
# Inside the backend folder:
cd backend
npm install
```

### Running the Backend

#### Development Mode (with hot-reload via `tsx`)
```bash
npm run dev
```
Server starts on **`http://localhost:5000`** with real-time console logs and route updates.

#### Production Build & Run
```bash
# 1. Compile TypeScript into dist/
npm run build

# 2. Run compiled production server
npm start
```

#### Running from Project Root
From the parent project directory (`c:/Users/DELL/Desktop/next_govt_portal`):
```bash
npm run dev:backend
```

---

## 3. API Endpoints Reference

All endpoints are prefixed with `/api/v1`.

### 3.1. Jobs Module (`/api/v1/jobs`)

| Method | Endpoint | Description | Query Parameters / Body |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/jobs` | Get paginated recruitment listings | `query`, `department`, `qualification`, `state`, `status`, `isWalkIn`, `minSalary`, `maxSalary`, `sortBy`, `page`, `limit` |
| `GET` | `/api/v1/jobs/taxonomies` | Get counts by department, state, qualification & status | None |
| `GET` | `/api/v1/jobs/:slugOrId` | Get detailed job specs & related jobs | `:slugOrId` (e.g. `ts-police-constable-recruitment-2026`) |
| `POST` | `/api/v1/jobs` | Create a new job notification | JSON payload (title, organization, department, totalVacancies, etc.) |
| `PUT` | `/api/v1/jobs/:id` | Update an existing job | JSON payload with updated fields |
| `DELETE` | `/api/v1/jobs/:id` | Delete a job notification | `:id` |

#### Example Query:
```bash
# Search for railway jobs with graduation qualification
curl "http://localhost:5000/api/v1/jobs?department=railway&qualification=graduate&page=1&limit=5"
```

---

### 3.2. States Module (`/api/v1/states`)

| Method | Endpoint | Description | Query Parameters |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/states` | List all 28 Indian States & 8 UTs | `region` (South, North, West, East, Central, North-East, UT), `search`, `isUnionTerritory` |
| `GET` | `/api/v1/states/statistics` | Aggregated states & active jobs counts | None |
| `GET` | `/api/v1/states/:slug` | State PSC info + active jobs in state | `:slug` (e.g. `telangana`, `andhra-pradesh`) |

#### Example Query:
```bash
# Fetch Telangana state details and active recruitments
curl "http://localhost:5000/api/v1/states/telangana"
```

---

### 3.3. Contact / Candidate Feedback (`/api/v1/contact`)

| Method | Endpoint | Description | Body |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/contact` | Submit feedback or correction request | `{ "name": "...", "email": "...", "topic": "...", "message": "..." }` |
| `GET` | `/api/v1/contact` | List submitted inquiries (Admin) | None |
| `PATCH`| `/api/v1/contact/:id/resolve` | Mark inquiry as resolved (Admin) | `:id` |

---

### 3.4. Daily Job Alert Subscriptions (`/api/v1/subscriptions`)

| Method | Endpoint | Description | Body |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/subscriptions` | Subscribe email for daily alerts | `{ "email": "aspirant@example.com", "preferredStates": ["Telangana"] }` |
| `POST` | `/api/v1/subscriptions/unsubscribe` | Unsubscribe email from alerts | `{ "email": "aspirant@example.com" }` |
| `GET` | `/api/v1/subscriptions` | List active subscribers (Admin) | None |

---

### 3.5. System Health (`/api/v1/health`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Uptime, system memory, Node version & route map |

---

## 4. Standard Response Envelope (Views)

All API responses follow a uniform JSON structure:

```json
{
  "success": true,
  "message": "Retrieved 10 recruitment notifications",
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 10,
    "totalItems": 22,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "timestamp": "2026-09-26T08:50:00.000Z"
}
```

In case of error:
```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "Missing required fields: title, organization..."
  },
  "timestamp": "2026-09-26T08:50:00.000Z"
}
```
