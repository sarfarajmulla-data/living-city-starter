# The Living City 🏙️

A real-time **smart-city operations dashboard** for the CodeChef-VIT Core Committee
Recruitment 2027 (Frontend Domain). It monitors and manages a simulated city:
four districts with live traffic, power and pollution levels, city-wide
statistics, active-event alerts, an event log, and the ability to take corrective
actions on each district.

The backend is a provided Node.js simulation server (in `server/`, **not
modified**). This repository contains the **React + Vite frontend** in `client/`.

---

## ✨ Features

**Phase 1 — Foundation (complete)**
- Polished **dark "control room"** design system (typography, spacing, colour tokens).
- Responsive dashboard layout: header, city-wide summary, district grid, event log.
- Reusable, modular component architecture (container + presentational split).
- Fully wired **API client + Vite proxy** to the backend.

**Phase 2 — Mandatory core (complete)**
- **Live polling** of `/api/city` every 2 seconds, with cleanup on unmount.
- **All four districts** (Residential, Commercial, Industrial, Green Zone) with traffic, power, pollution, power status and active events.
- **Level colours**: green (0–39) / yellow (40–69) / red (70–100), applied from real values.
- **Power-off styling**: districts with `powerOn: false` render dark, dashed and dimmed.
- **City summary**: averages + happiness, updating automatically.
- **Three district actions**: `add_bus`, `plant_trees`, `toggle_power` via `POST /api/districts/:id/action`.
- **Action feedback**: buttons disabled while in flight, success messages shown, district flashes on success, city refreshed, server errors displayed, plant-trees-without-power restricted.
- **Active events**: `TRAFFIC_JAM` / `POWER_OUTAGE` badges with live elapsed duration.
- **Event log**: `GET /api/events?since=` delta polling, newest first, deduplicated, typed by `ACTION`/`EVENT`/`RESOLVED`.
- **Loading & connection handling**: first-load skeleton, connection-lost banner, last-known-data retention, automatic retry and recovery.

**Optional / bonus (planned, after mandatory core)**
- Happiness / pollution history chart (`/api/city/history`).
- District filtering & sorting.
- District detail panel.
- Animated / illustrated city map.
- Mobile-friendly responsive layout.

---

## 🧱 Technology stack

| Layer | Choice |
|---|---|
| Framework | React 18 |
| Build tool / dev server | Vite 5 |
| Language | JavaScript (ES modules) |
| Styling | Plain CSS with custom properties (design system) |
| Backend | Provided Node.js `http` server (zero dependencies) |

No UI or chart libraries are used yet, keeping the dependency footprint minimal.

---

## 🚀 Setup & run

### Prerequisites
- **Node.js 18+** (developed on Node 22).

### 1. Start the backend (required)
The API must be running for the frontend to fetch data.
```bash
cd server
npm install
npm start
```
The API runs at **http://localhost:4000**. Keep this terminal open.

> Tip: run `npm run start:chaos` instead to make ~10% of requests fail with a
> `500` — useful for testing error handling and recovery.

### 2. Start the frontend
```bash
cd client
npm install
npm run dev
```
Open the URL it prints (default **http://localhost:5173**). The Vite dev server
proxies `/api/*` to `http://localhost:4000`, so the app reaches the backend with
no CORS configuration.

### 3. (Optional) Production build
```bash
cd client
npm run build      # outputs to client/dist
npm run preview    # serve the production build
```

---

## 🗂️ Project structure

```
living-city-starter/
├── README.md               # this file
├── LEARNING_GUIDE.md       # progressive learning documentation
├── AI_USE.md               # AI assistance transparency
├── server/                 # provided backend — DO NOT MODIFY
│   ├── index.js
│   └── package.json
└── client/                 # our frontend
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx        # React entry
        ├── App.jsx         # root container / layout (state, polling, actions)
        ├── api.js          # all backend calls
        ├── hooks/
        │   └── useNow.js   # ticks every second (live event durations)
        ├── utils/
        │   └── levels.js   # 0-39 / 40-69 / 70-100 colour rule
        └── components/
            ├── Header.jsx          # brand bar + connection status
            ├── ConnectionBanner.jsx # connection-lost banner
            ├── SummaryPanel.jsx    # city-wide stats (avgs + happiness)
            ├── HistoryChart.jsx    # SVG trend chart (bonus)
            ├── DistrictGrid.jsx    # 2×2 grid of district cards
            ├── DistrictCard.jsx    # one district: badges, metrics, actions
            ├── Metric.jsx          # one colour-coded bar
            └── EventLog.jsx        # event list, newest first
    └── index.css        # design system
```

---

## 🖼️ Screenshots

Start both the backend and frontend (see Setup above), then open the dashboard
at **http://localhost:5173** and capture:

1. **Dashboard overview** — the full dashboard with summary cards, the history
   chart, the four district cards, and the event log.
2. **District action** — click a district action button (e.g. *Add Bus*) and
   capture the success feedback and the district highlight.
3. **Connection-lost state** — stop the backend (`Ctrl+C` in the server
   terminal) while the app is running, and capture the red connection-lost
   banner with the last known data still visible. Restart the server to confirm
   the banner clears automatically.

> Tip: on macOS use `Cmd+Shift+4`; on Windows/Linux use the Snipping Tool or
> `Alt+PrintScreen`. Paste the images into this section before submitting.

---

## 📡 API reference (provided backend)

Base URL: `http://localhost:4000`. All responses are JSON. Errors always look
like `{ "error": "message" }`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/city` | All districts and the city summary |
| GET | `/api/city/history?limit=20` | Last N summary readings, oldest first (max 100) |
| POST | `/api/districts/:id/action` | Act on one district |
| GET | `/api/events?since=<timestamp>` | Log entries after the given time, oldest first |

### GET `/api/city`

```json
{
  "timestamp": 1730962000000,
  "districts": [
    {
      "id": "industrial",
      "name": "Industrial",
      "traffic": 55,
      "power": 80,
      "pollution": 78,
      "powerOn": true,
      "activeEvent": null
    }
  ],
  "summary": { "avgTraffic": 48, "avgPower": 61, "avgPollution": 44, "happiness": 54 }
}
```

- District ids: `residential`, `commercial`, `industrial` and `green`.
- All values are whole numbers from 0 to 100.
- `activeEvent` is `null` or `{ "id": "ev3", "type": "TRAFFIC_JAM", "startedAt": 1730961990000 }`. Its `type` is `TRAFFIC_JAM` or `POWER_OUTAGE`.

### GET `/api/city/history?limit=20`

An array of `{ timestamp, avgTraffic, avgPower, avgPollution, happiness }`, oldest first.

### POST `/api/districts/:id/action`

Example: `POST /api/districts/commercial/action` with body (send header `Content-Type: application/json`):

```json
{ "action": "add_bus" }
```

| Action | Effect |
|---|---|
| `add_bus` | Traffic −20 (wears off over time). Fixes a `TRAFFIC_JAM`. |
| `plant_trees` | Pollution −15 (wears off over time). Not allowed when the district has no power. |
| `toggle_power` | Turns the district's power off or on. Turning it on fixes a `POWER_OUTAGE`. |

- Success: `200` with `{ "ok": true, "message": "Bus route added to Commercial" }`
- Failure: `400` with `{ "error": "..." }`. An unknown district returns `404`.

### GET `/api/events?since=<timestamp>`

```json
[
  { "id": 12, "timestamp": 1730962001000, "type": "ACTION", "message": "Bus route added to Commercial" }
]
```

- `type` is `ACTION`, `EVENT` or `RESOLVED`.
- Without `since`, it returns the latest 50 events.
- To get only new events, pass the `timestamp` of the newest event you already have.

### Example

```js
const API = "http://localhost:4000";

const city = await fetch(`${API}/api/city`).then((r) => r.json());

const res = await fetch(`${API}/api/districts/commercial/action`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ action: "add_bus" }),
});
const result = await res.json(); // { ok, message } or { error }
```

---

## 🧭 Design decisions

- **Dark theme**: a monitoring dashboard is read continuously; a dark background
  reduces glare, makes status colours and data bars pop, and lets "power off"
  districts read naturally as dimmed.
- **Centralised API client** (`api.js`): one place owns networking so components
  stay pure and the base URL lives in a single spot.
- **Centralised colour rule** (`utils/levels.js`): the green/yellow/red mapping
  exists once, never scattered across components.
- **Container / presentational split**: layout and visuals are decoupled from data
  fetching, so live API wiring lands without rewriting components.

---

## 📄 Documentation

- **`LEARNING_GUIDE.md`** — progressive concepts, architecture, code walkthroughs,
  interview Q&A, and a learning-status tracker.
- **`AI_USE.md`** — transparent record of AI assistance and the areas you should
  understand independently.

---

Good luck! 🏙️
