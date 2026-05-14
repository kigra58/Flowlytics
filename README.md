# Analytics Platform

A production-quality, full-stack user analytics system for tracking session behavior, visualizing click heatmaps, and exploring event-level data — built as a lightweight alternative to commercial platforms like Mixpanel or FullStory.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT SITE                               │
│  <script src="tracker.js"></script>                             │
│  analytics.init({ apiUrl: "http://localhost:5000/api/events" }) │
└──────────────────────────┬──────────────────────────────────────┘
                           │  POST /api/events (beacon / fetch)
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                   BACKEND (Node.js + Express)                    │
│                                                                  │
│  Routes → Controllers → Services → Repositories → MongoDB        │
│                                                                  │
│  Middleware: Helmet · CORS · Rate Limit · Zod Validation         │
│             Mongo Sanitize · Winston Logger                      │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                        MongoDB                                   │
│                                                                  │
│  Collection: events                                              │
│  Indexes: session_id, page_url+event_type, timestamp, compound  │
└──────────────────────────┬───────────────────────────────────────┘
                           │  REST APIs
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│               DASHBOARD (Next.js 14 App Router)                  │
│                                                                  │
│  Pages: Overview · Sessions · Session Detail · Heatmap ·         │
│         Analytics                                                │
│                                                                  │
│  Stack: TanStack Query · Zustand · Recharts · Tailwind CSS       │
└──────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Tracking SDK** | Vanilla JS (TypeScript source), navigator.sendBeacon, fetch, localStorage |
| **Backend** | Node.js 20, Express 4, TypeScript 5, Mongoose 8 |
| **Validation** | Zod 3 |
| **Logging** | Winston 3 (dev: colorized, prod: JSON) |
| **Security** | Helmet, CORS, express-rate-limit, express-mongo-sanitize |
| **Database** | MongoDB 7 with compound indexes |
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS 3 |
| **Data Fetching** | TanStack Query v5 (React Query) |
| **State** | Zustand |
| **Charts** | Recharts |
| **Testing** | Jest + Supertest (API), Jest + jsdom (SDK) |
| **Containers** | Docker + docker-compose |

---

## Features

### Tracking SDK (`/sdk`)
- Auto-tracks `page_view` on load
- Tracks all `click` events with coordinates (x, y)
- Persistent session ID via localStorage with TTL
- Offline event queue with retry logic (max 3 retries)
- Batch sending to `/api/events/batch`
- Single-event sending via `navigator.sendBeacon` with fetch fallback
- Flush on page unload (`beforeunload`)
- Zero dependencies — single `tracker.js` file for script-tag usage

### Backend APIs
- `POST /api/events` — single event ingestion
- `POST /api/events/batch` — bulk ingestion (up to 100 events)
- `GET /api/sessions` — paginated session list with search
- `GET /api/sessions/:sessionId` — session detail with event timeline
- `GET /api/heatmap?page_url=` — click coordinate clusters
- `GET /api/analytics/summary` — totals, averages
- `GET /api/analytics/top-pages` — most visited URLs
- `GET /api/analytics/event-breakdown` — event type distribution
- `GET /health` — health check endpoint

### Dashboard Pages
| Page | Description |
|---|---|
| **Overview** | Stat cards + event distribution pie chart + top pages bar chart |
| **Sessions** | Searchable, paginated session table with device info |
| **Session Detail** | Chronological event timeline with coordinates and metadata |
| **Heatmap** | Canvas-based click density visualization per URL |
| **Analytics** | Full analytics deep-dive with charts and data tables |

---

## Project Structure

```
analytics-platform/
├── backend/
│   ├── src/
│   │   ├── config/          # env validation (Zod), DB connection
│   │   ├── controllers/     # thin HTTP handlers
│   │   ├── middleware/       # error handler, rate limiter, logger, validator
│   │   ├── models/          # Mongoose schema + indexes
│   │   ├── repositories/    # MongoDB queries + aggregation pipelines
│   │   ├── routes/          # Express routers
│   │   ├── services/        # business logic layer
│   │   ├── types/           # shared TypeScript interfaces
│   │   ├── utils/           # logger, asyncHandler, apiResponse
│   │   ├── validators/      # Zod schemas
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # bootstrap + graceful shutdown
│   ├── tests/               # Supertest integration tests
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages
│   │   │   ├── page.tsx     # Overview
│   │   │   ├── sessions/    # Sessions list + detail
│   │   │   ├── heatmap/     # Heatmap page
│   │   │   └── analytics/   # Analytics deep-dive
│   │   ├── components/
│   │   │   ├── ui/          # Card, Badge, Skeleton, Pagination, SearchInput, StatCard
│   │   │   ├── layout/      # Sidebar, Header
│   │   │   ├── sessions/    # SessionsTable, SessionTimeline
│   │   │   ├── heatmap/     # HeatmapCanvas (canvas-based)
│   │   │   └── analytics/   # EventBreakdownChart, TopPagesChart
│   │   ├── hooks/           # useSessions, useHeatmap, useAnalytics
│   │   ├── lib/             # Axios instance, React Query client
│   │   ├── services/        # API service functions
│   │   ├── store/           # Zustand app store
│   │   ├── types/           # TypeScript interfaces
│   │   └── utils/           # date/number formatters
│   ├── Dockerfile
│   └── package.json
│
├── sdk/
│   ├── src/
│   │   ├── types.ts         # TypeScript interfaces
│   │   ├── session.ts       # sessionId management
│   │   ├── queue.ts         # localStorage event queue
│   │   ├── tracker.ts       # core Tracker class
│   │   └── index.ts         # exports + window.analytics singleton
│   ├── tracker.js           # standalone browser bundle (no build needed)
│   ├── tests/
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## Setup

### Prerequisites
- Node.js 20+
- MongoDB 7 (local) or MongoDB Atlas URI
- npm 10+

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI
npm run dev
# Server starts at http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
# Ensure NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev
# Dashboard at http://localhost:3000
```

### 3. SDK (optional — only needed if modifying the TypeScript source)

```bash
cd sdk
npm install
npm run build
# Produces dist/ and keeps tracker.js as-is
```

### 4. Inject tracker into any webpage

```html
<script src="/path/to/tracker.js"></script>
<script>
  analytics.init({
    apiUrl: "http://localhost:5000/api/events",
    debug: true           // optional: enables console logging
  });
</script>
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | Runtime environment |
| `PORT` | `5000` | HTTP port |
| `MONGODB_URI` | — | **Required.** MongoDB connection string |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed CORS origins (comma-separated) |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limit window (ms) |
| `RATE_LIMIT_MAX` | `100` | Max requests per window |
| `LOG_LEVEL` | `info` | Winston log level |

### Frontend (`frontend/.env.local`)

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Backend API base URL |

---

## API Documentation

### POST /api/events
Track a single event.

**Request body:**
```json
{
  "session_id": "abc123",
  "event_type": "click",
  "page_url": "https://example.com/pricing",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "coordinates": { "x": 540, "y": 320 },
  "metadata": {
    "viewport": { "width": 1440, "height": 900 },
    "browser": "Chrome",
    "device_type": "desktop",
    "user_agent": "Mozilla/5.0 ...",
    "referrer": "https://google.com"
  }
}
```

**Response:** `201 Created`
```json
{ "success": true, "data": { "_id": "...", "session_id": "abc123", ... }, "message": "Event tracked" }
```

---

### POST /api/events/batch
Track up to 100 events at once.

**Request body:**
```json
{ "events": [ { ...event1 }, { ...event2 } ] }
```

**Response:** `201 Created`
```json
{ "success": true, "data": { "count": 2 }, "message": "2 events tracked" }
```

---

### GET /api/sessions
Paginated session list.

**Query params:** `page` (default 1), `limit` (default 20, max 100), `search` (session_id prefix)

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "session_id": "abc123",
        "total_events": 14,
        "first_seen": "2024-01-15T10:00:00.000Z",
        "last_seen": "2024-01-15T10:25:00.000Z",
        "pages_visited": 3,
        "device_type": "desktop"
      }
    ],
    "total": 45,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

---

### GET /api/sessions/:sessionId
Session detail with ordered event list.

**Response:**
```json
{
  "success": true,
  "data": {
    "session": { "session_id": "abc123", "total_events": 14, ... },
    "events": [ { "_id": "...", "event_type": "page_view", ... } ]
  }
}
```

---

### GET /api/heatmap
Click coordinate clusters for a URL.

**Query params:** `page_url` (required, URL-encoded)

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://example.com/pricing",
    "clicks": [
      { "x": 540, "y": 320, "count": 12 },
      { "x": 200, "y": 150, "count": 5 }
    ]
  }
}
```

---

### GET /api/analytics/summary

```json
{
  "success": true,
  "data": {
    "totalEvents": 1542,
    "totalSessions": 89,
    "avgEventsPerSession": 17,
    "topEventType": "page_view",
    "uniquePages": 24
  }
}
```

---

### GET /api/analytics/top-pages

```json
{
  "success": true,
  "data": {
    "pages": [
      { "url": "https://example.com/", "views": 210, "clicks": 87, "total": 297 }
    ]
  }
}
```

---

### GET /api/analytics/event-breakdown

```json
{
  "success": true,
  "data": {
    "breakdown": [
      { "event_type": "page_view", "count": 900, "percentage": 58.36 },
      { "event_type": "click", "count": 642, "percentage": 41.64 }
    ]
  }
}
```

---

## Database Schema

### Collection: `events`

```
{
  _id:          ObjectId
  session_id:   String     — identifies a user session
  event_type:   String     — "page_view" | "click" | "scroll" | "custom"
  page_url:     String     — full URL where the event occurred
  timestamp:    Date       — when the event happened (client-side)
  coordinates:  { x, y }  — click position in viewport pixels (click events only)
  metadata: {
    viewport:   { width, height }
    browser:    String
    device_type: String
    user_agent: String
    referrer:   String
  }
  createdAt:    Date       — server insertion timestamp
}
```

### Indexes

| Index | Fields | Purpose |
|---|---|---|
| `session_id_1` | `{ session_id: 1 }` | Session lookup |
| `session_ts` | `{ session_id: 1, timestamp: 1 }` | Session journey (sorted by time) |
| `url_type` | `{ page_url: 1, event_type: 1 }` | Heatmap: filter clicks per URL |
| `type_ts` | `{ event_type: 1, timestamp: -1 }` | Event breakdown + recent events |
| `ts` | `{ timestamp: -1 }` | Global time-range queries |

### Query Optimization Strategy

- **Sessions list**: aggregation pipeline groups by `session_id`, uses `$facet` for count + pagination in one round-trip
- **Heatmap**: filters `event_type=click` on a specific `page_url`, rounds coordinates to grid cells (`$round` to nearest 10px) and groups by `{x, y}` for density clustering
- **Analytics**: `$facet` allows parallel aggregation of totals, unique counts, and top items in a single query
- **Lean queries**: `.lean()` for read-only document fetches (avoids Mongoose overhead)

---

## Running Tests

```bash
# Backend API tests (requires MongoDB running on :27017)
cd backend
npm test

# SDK unit tests (no MongoDB needed)
cd sdk
npm test
```

---

## Docker Deployment

```bash
# Start all services (MongoDB + Backend + Frontend)
docker-compose up --build

# Run only the database (for local dev)
docker-compose up mongodb
```

Services:
- MongoDB: `localhost:27017`
- Backend API: `http://localhost:5000`
- Frontend Dashboard: `http://localhost:3000`

---

## Deployment Guides

### Backend on Railway / Render
1. Push `backend/` to a GitHub repo
2. Set environment variables (`MONGODB_URI`, `CORS_ORIGIN`, etc.)
3. Set build command: `npm run build`
4. Set start command: `npm start`

### Frontend on Vercel
1. Import `frontend/` directory in Vercel
2. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL
3. Deploy — Vercel handles the rest

### MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create a database user and copy the connection string
3. Set `MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/analytics`

---

## Assumptions & Trade-offs

| Decision | Rationale |
|---|---|
| MongoDB over SQL | Flexible schema suits evolving event metadata; strong aggregation pipeline for analytics |
| No authentication | Scope is a demo platform; add JWT middleware + user collection for production |
| Coordinate rounding to 10px grid | Reduces cardinality for heatmap grouping without losing visual precision |
| `navigator.sendBeacon` with fetch fallback | Ensures events are sent even on page unload without blocking navigation |
| localStorage queue | Simple offline support; Redis queue (BullMQ) is the production upgrade path |
| Batch interval 3s | Balances server load against event freshness; configurable per SDK init |
| TanStack Query staleTime 30s | Reduces redundant API calls on frequent navigation within the dashboard |
| `$facet` pagination | Avoids two separate queries (count + data) per paginated response |

---

## Future Improvements

- **Real-time events** with Socket.IO or Server-Sent Events
- **Session replay** — record DOM mutations, replay user journeys
- **Auth & multi-tenancy** — JWT auth, project namespacing
- **Redis caching** — cache analytics summary (TTL 60s) for high-traffic APIs
- **Event queue** — Kafka or BullMQ for high-throughput ingestion
- **Geo analytics** — enrich IP with country/city using MaxMind GeoIP
- **Scroll depth tracking** — track how far users scroll per page
- **Custom events** — `analytics.track('signup', { plan: 'pro' })`
- **Alerting** — notify when session volume drops significantly
- **SDK minification** — Rollup/esbuild pipeline for sub-2KB gzipped bundle
