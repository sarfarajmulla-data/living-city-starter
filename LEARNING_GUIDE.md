# LEARNING_GUIDE.md — The Living City

> A progressive learning document for the CodeChef-VIT Core Committee Recruitment 2027
> frontend assignment. It grows with each development phase. **Never assume you
> understand a concept just because the code was written — use the status markers
> below honestly.**

## Learning Status (updated each phase)

| Concept | Explained | Practised by me | Independently demonstrated | Not yet understood |
|---|---|---|---|---|
| React components | ✅ | — | — | — |
| JSX syntax | ✅ | — | — | — |
| `useState` / state | ✅ | — | — | — |
| Props (parent → child data flow) | ✅ | — | — | — |
| `useEffect` (side effects) | ✅ | — | — | — |
| `useEffect` cleanup & unmount | ✅ | — | — | — |
| Polling with `setInterval` | ✅ | — | — | — |
| `useRef` (mutable value without re-render) | ✅ | — | — | — |
| Vite dev server & proxy | ✅ | — | — | — |
| Vite `allowedHosts` allow-list & wildcard suffix | ✅ | — | — | — |
| CSS design tokens / variables | ✅ | — | — | — |
| `fetch` & async/await | ✅ | — | — | — |
| Presentational vs container components | ✅ | — | — | — |
| Action requests (POST) & busy state | ✅ | — | — | — |
| Error handling & connection recovery | ✅ | — | — | — |
| Event `since` delta polling & deduplication | ✅ | — | — | — |
| Elapsed-duration calculation | ✅ | — | — | — |

> The columns are deliberately strict. "Explained" means it was explained to you.
> You should move a concept to "Practised" / "Independently demonstrated" only
> when **you** have actually done it or can explain it back without help.

---

## 1. Project overview

**The Living City** is a real-time dashboard that monitors and manages a simulated
smart city. A provided Node.js backend runs a live simulation of four districts
(`residential`, `commercial`, `industrial`, `green`), each with traffic, power
and pollution levels that drift over time and occasionally trigger events (traffic
jams, power outages).

Our job is the **frontend**: fetch the city state, display it clearly, let the user
perform actions (`add_bus`, `plant_trees`, `toggle_power`), show events and an
event log, and handle connection loss gracefully.

The server is fixed and lives in `server/` — we **never modify it**. All our work
lives in `client/`.

## 2. Technology stack & why it was selected

| Choice | Why |
|---|---|
| **React 18** | The assignment's stated preference. Component-based UI maps cleanly onto the OOP you know from Java/Python: a component is like a class that describes *what to show*. |
| **Vite 5** | Fast dev server, first-class proxy config (needed to reach the backend), and a tiny build. The starter `client/README.md` explicitly suggests `npm create vite`. |
| **JavaScript (not TypeScript)** | Keeps the barrier low while you're learning. TypeScript can be added later if desired. |
| **Plain CSS with custom properties** | No CSS framework dependency. CSS variables give us a real design system with zero extra weight, and the colour logic stays readable. |

We deliberately avoid extra libraries for now. The only dependency that will be
added later is an optional chart library for the bonus history chart.

## 3. HTML, CSS, JavaScript and React concepts used (Phase 1)

### HTML / the document entry point
- `index.html` is the **entry point** of the app. It contains a single empty
  `<div id="root"></div>` and loads `/src/main.jsx`. React takes over that div.
- This is the same idea as `main()` in Java/C — the program's starting point.

### CSS / design system
- **CSS custom properties** (`--bg`, `--accent`, `--level-low`, …) are variables
  declared once in `:root` and referenced anywhere with `var(--name)`. Change one
  value → the whole app updates. This is our **design system**.
- **Class-based colouring**: the level colour (green/yellow/red) is applied via
  classes like `fill--low`, `fill--medium`, `fill--high`, defined once in CSS.
- **Responsive layout** with CSS Grid and `@media` queries (2×2 district grid on
  desktop, single column on mobile).

### JavaScript / React
- **JSX** — a syntax extension that looks like HTML but compiles to `React.createElement`.
  `<Metric label="Traffic" value={34} />` is a call to the `Metric` component.
- **Component** — a function that returns JSX describing part of the UI. Compare to
  a Java class with a method that returns a description of what to draw.
- **Props** — data passed from a parent component to a child. `<Metric label=… />`
  passes `label` as a prop. This is the one-way data flow that keeps components
  reusable and predictable.
- **`ReactDOM.createRoot(...).render(<App />)`** — mounts the root component into
  the DOM. Everything visible on screen is React-rendered from this point.

## 4. Important programming concepts

- **One-way data flow**: data moves top-down from container (App) → presentational
  components (Header, SummaryPanel, DistrictGrid…). Children never mutate parent
  data directly.
- **Separation of concerns**: `api.js` handles all networking; `utils/levels.js`
  owns the colour rule; components only render. This means each piece is testable
  and changeable independently.
- **Reusable components**: `Metric` is written once and used for traffic, power
  and pollution across every district card. No copy-paste duplication.

## 5. Component structure & architecture

```
client/
├── index.html              # HTML entry point (mounts React into #root)
├── package.json            # dependencies & scripts (dev/build/preview)
├── vite.config.js          # dev server config + /api proxy to :4000
└── src/
    ├── main.jsx            # React bootstrap / mount
    ├── App.jsx             # ROOT container — state, polling, actions, layout
    ├── index.css           # DESIGN SYSTEM — all tokens, base styles, components
    ├── api.js              # ALL backend calls (fetch wrappers) — wired to the UI
    ├── hooks/
    │   └── useNow.js       # ticks every second (for live event durations)
    ├── utils/
    │   └── levels.js       # 0-39 / 40-69 / 70-100 colour rule (single source)
    └── components/
        ├── Header.jsx          # sticky brand bar + connection status dot
        ├── ConnectionBanner.jsx # red "connection lost" banner (shown when offline)
        ├── SummaryPanel.jsx    # 4 city-wide stat cards (avgs + happiness)
        ├── DistrictGrid.jsx    # responsive 2×2 grid of district cards
        ├── DistrictCard.jsx    # one district: badges, 3 metrics, 3 action buttons
        ├── Metric.jsx          # one colour-coded bar (label + value + fill)
        └── EventLog.jsx        # scrollable event list, newest first
```

**Two component types** (important for interviews):
- **Container components** (e.g. `App`): own state, polling, and data flow. In
  Milestone 2 `App` holds the live city data, the event log, connection state,
  busy action state, and the flash counters — and passes slices down as props.
- **Presentational components** (e.g. `Metric`, `DistrictCard`): receive data via
  props and render it. They have no knowledge of the API. This split is why the
  wiring lives entirely in `App` and the components stay reusable.

## 6. API integration & data flow

- The backend runs at `http://localhost:4000` (`server/index.js`, port 4000).
- `vite.config.js` **proxies** `/api/*` → `http://localhost:4000`. The frontend
  therefore calls relative URLs like `/api/city`.
  - Why a proxy instead of hard-coding `http://localhost:4000`? (1) one place to
    change the URL, (2) in hosted/preview environments the browser isn't on the
    same machine as the server, so `localhost` from the browser would fail — the
    Vite dev server runs alongside the server and forwards for us, (3) avoids CORS
    headaches.
- `api.js` wraps `fetch` in one `request()` helper that:
  - catches network errors → throws a readable message,
  - parses JSON,
  - throws on non-2xx with the server's `{ error }` text,
  - returns clean data on success.
- **Milestone 2 status**: `api.js` is **fully wired** into the UI. `App` calls
  `fetchCity()` on a 2-second interval, `fetchEvents(since)` for incremental
  event updates, and `performAction(id, action)` for the three district actions.
  The placeholder data file has been removed — all displayed data is real
  backend data.

## 7. Important code walkthroughs

### `utils/levels.js` — the colour rule
```js
export function levelFor(value) {
  if (value < 40) return "low";
  if (value < 70) return "medium";
  return "high";
}
```
A single function encodes the assignment's 0–39 / 40–69 / 70–100 rule. Every
coloured bar calls this, so the rule exists in exactly one place.

### `Metric.jsx` — a reusable presentational component
Takes `{ label, value }`, clamps the value to 0–100, and renders a track with a
fill whose **width** is the percentage and whose **colour class** comes from
`levelClass(value)`. Used for traffic, power and pollution.

### `App.jsx` — the layout shell
Composes `Header → (ConnectionBanner) → SummaryPanel → DistrictGrid → EventLog`.
In Milestone 2 it owns all state and data flow: it polls `/api/city` every 2
seconds, syncs new events via `?since=`, handles action requests, tracks
per-district busy state and flash counters, and manages connection state. The
layout is unchanged from Phase 1 — only the data source and wiring are new.

### `App.jsx` — state, polling and actions (Milestone 2)

**`useState` — the app's memory.** Each `useState` call adds a piece of state
that survives re-renders:
```js
const [city, setCity] = useState(null);      // last /api/city response
const [connected, setConnected] = useState(null); // null=unknown, true/false
const [busy, setBusy] = useState(null);       // in-flight { districtId, action }
```
Think of `city` as an instance variable in Java/Python, and `setCity` as the
method that updates it. When a state value changes, React automatically
re-renders the component with the new value.

**`useEffect` — side effects.** `useEffect` runs after render. With an empty
dependency array `[]`, it runs **once** after the first render. This is where
we set up polling:
```js
useEffect(() => {
  let cancelled = false;
  async function poll() {
    try {
      const data = await fetchCity();
      if (cancelled) return;
      setCity(data);
      setConnected(true);
    } catch (err) {
      setConnected(false);   // keep last city data on screen
    }
  }
  poll();
  const id = setInterval(poll, 2000);  // every 2 seconds
  return () => { cancelled = true; clearInterval(id); }; // cleanup on unmount
}, []);
```
**Why cleanup matters:** the function returned from `useEffect` runs when the
component unmounts. `clearInterval` stops polling so we don't keep making
requests (or setting state) after the app is gone. `cancelled` guards against
setting state on an unmounted component.

**Connection recovery:** on success we `setConnected(true)` and clear the error;
on failure we `setConnected(false)` but **do not clear `city`** — so the last
good data stays visible while the banner shows. The next poll automatically
retries; when the server comes back, the banner disappears.

**Action requests:** `handleAction` calls `performAction`, sets `busy` (disabling
the button), and on success refreshes city data immediately and bumps the
district's `flashKeys` counter (triggering the flash animation). On failure it
shows the server's error message. `plant_trees` is also disabled when `powerOn`
is false, matching the backend's 400 restriction.

**Event delta polling:** a `useRef` (`lastEventTsRef`) stores the newest event
timestamp. Each event poll sends `?since=<that timestamp>`, so the server returns
only events created after it. New entries are merged and deduplicated by `id`,
preserving existing entries without duplication.

### `useNow.js` — live elapsed duration

A custom hook that returns a `now` timestamp updated every second via
`setInterval` + `useState`. `DistrictCard` uses it to compute
`now - activeEvent.startedAt` so the "active for Xm Ys" badge ticks live without
waiting for a city poll. The interval cleans itself up on unmount.

### `HistoryChart.jsx` — a dependency-free SVG line chart (bonus)

The bonus history chart uses `GET /api/city/history`, which returns an array of
`{ timestamp, avgTraffic, avgPower, avgPollution, happiness }` (oldest first).
`App` polls it on a slower cadence (5s) and passes the array down to
`HistoryChart` as a prop.

**Why SVG instead of a chart library (Chart.js / Recharts)?**
- **Zero dependencies** — the assignment allows chart libraries, but the chart
  is simple (one line + area + axes), so hand-drawn SVG keeps the footprint
  minimal and the code fully understandable.
- **Full control** — we control every coordinate, colour and label, which makes
  it easy to explain in an interview.

**How it works:** the chart maps each data point to SVG coordinates using two
scale functions — `xFor(i)` maps the point's index to an x position, and
`yFor(v)` maps a 0–100 value to a y position (inverted, so 0 is at the bottom).
The points are joined into a `M … L … L …` path for the line, and the same path
is closed down to the bottom axis for the filled area (using an SVG gradient).
A metric selector (`useState`) lets the user switch between Happiness, Pollution,
Traffic and Power — that's local *view* state, not data state.

**Key idea:** the chart is presentational. It receives `data` and renders it.
Only `App` owns the fetching. This is the same container/presentational split
used everywhere else.

## 8. Implementation decisions & alternatives

| Decision | Alternative considered | Why we chose this |
|---|---|---|
| Dark "control room" theme | Light theme | Dark reduces glare for a continuously-read dashboard, makes status colours pop, and makes "power off" districts naturally read as dimmed. |
| Vite proxy for `/api` | Direct `fetch("http://localhost:4000")` | Proxy is robust across local + preview environments and keeps one URL. |
| Central `api.js` | Inline `fetch` in components | Single source for networking; components stay pure. |
| Central `levels.js` | Hard-code colours in CSS/JSX | Rule changes in one place; no inconsistency. |
| `allowedHosts` as an array (`["localhost", ".e2b.app"]`) | `allowedHosts: true` (accept all hosts) | `true` accepts every Host header. Vite 5.4 only accepts `true`, a string, an array of strings, or undefined — **not** a function. A leading-dot array entry acts as a suffix wildcard, so `".e2b.app"` matches any `*.e2b.app` preview host. This allows loopback + the sandboxed preview while rejecting arbitrary hosts. Dev-server only; no effect on the production build. |
| SVG line chart (hand-drawn) | Chart.js / Recharts library | The chart is simple enough that hand-drawn SVG adds **zero dependencies**, keeps the bundle small, and is fully controllable/explainable. A library would be justified if the chart grew complex (multiple series, interactions, tooltips). |
| History polled at 5s (slower than city's 2s) | Poll history at 2s | History is a trend view, not real-time critical. A slower cadence reduces requests while still showing a live-updating trend. |

## 9. Errors encountered & solutions

1. **Invalid JSX comments** — I first wrote `// comment` inside JSX markup in
   `Metric.jsx`. JSX comments must be `{/* comment */}`. Fixed immediately.
2. **Preview host rejected by Vite (HTTP 403)** — the live preview host was not in
   Vite's `allowedHosts`, so the page wouldn't load. Resolved with a safe
   allow-list: `allowedHosts: ["localhost", ".e2b.app"]` (the leading-dot entry
   matches any `*.e2b.app` host via a suffix wildcard). Restarting the dev server
   picked up the change.
3. **`allowedHosts` function form not supported on Vite 5.4** — I first tried
   `allowedHosts: (host) => host === "localhost" || host.endsWith(".e2b.app")`,
   but Vite 5.4.21 iterates the value as an array and threw
   `allowedHosts is not iterable`. The function form was added in a later Vite
   version. Fixed by using the supported array form with a wildcard suffix entry.
   Lesson: match config APIs to the installed version.
4. **`npm audit` findings (esbuild, moderate/critical)** — transitive dev-only
   dependency of Vite 5. Only fix is a breaking Vite 8 upgrade; esbuild is used at
   build/dev time only, never in the running app. Left as-is for now; noted for the
   submission. The `allowedHosts` allow-list above also narrows the exact
   dev-server attack surface this advisory describes.

## 10. Practical applications of the concepts

- **Components + props** → any UI built from reusable building blocks (buttons,
  cards, charts). This is how modern frontends are structured.
- **CSS variables** → theming, brand colours, dark/light mode switching.
- **Separation of concerns** → maintainable, testable codebases at any scale.
- **`fetch` + async/await** → any real-world app that talks to a backend.

## 11. Potential interview questions & answers (to grow)

**Q: What is a React component?**
A: A function that returns JSX describing a piece of the UI. Like a Java class
whose "render" method describes what to draw. Components compose other components.

**Q: What are props?**
A: Parameters passed from a parent to a child component. They are the data flowing
one-way down the tree, keeping components reusable and predictable.

**Q: Why a Vite proxy?**
A: To forward `/api` requests to the backend on port 4000 so the frontend uses
same-origin relative URLs. This keeps one API base and works across local and
hosted preview environments without CORS issues.

**Q: Why a design system with CSS variables?**
A: To keep colours, spacing and typography consistent and centrally changeable,
so the UI scales without scattered hard-coded values.

**Q: Why restrict Vite's `allowedHosts` instead of allowing all?**
A: `allowedHosts: true` accepts any Host header, which widens the dev-server's
exposure. Restricting it to `["localhost", ".e2b.app"]` still allows local dev
and the sandboxed preview (the leading-dot entry matches any `*.e2b.app` host)
while rejecting arbitrary hosts. It is a dev-server-only setting and has no
effect on the production build.

**Q: How does polling work, and why does the cleanup matter?**
A: A `useEffect` with an empty dependency array runs once after mount. It calls
the API immediately and then uses `setInterval` to repeat every 2 seconds. The
cleanup function returned from the effect runs `clearInterval` on unmount, so
polling stops when the component disappears — otherwise we'd keep making requests
and trying to update state on a component that no longer exists.

**Q: How does the app handle a server that goes offline?**
A: On a failed fetch, we set `connected=false` (showing the red banner) but we
**do not clear the last `city` data** — so the last known city stays on screen.
The interval keeps polling, so when the server comes back the next successful
poll sets `connected=true` and the banner disappears automatically. No manual
refresh is needed.

**Q: How do we avoid duplicating events in the log?**
A: We store the newest event timestamp in a `useRef`. Each event poll sends
`?since=<that timestamp>`, so the server returns only events created after it.
We merge the new entries in and deduplicate by `id` as a safety net, so existing
entries are preserved and never repeated.

**Q: Why is `plant_trees` disabled when a district has no power?**
A: The backend rejects `plant_trees` with a 400 error when `powerOn` is false
(`"No power in <District>"`). Disabling the button up front gives the user a
clear visual cue and avoids a pointless request — but even if a request were
sent, the server's error message would be shown via the error handling path.

**Q: Why did you build the history chart with SVG instead of a chart library?**
A: The chart is simple — one line, an area fill, and axes. Hand-drawn SVG adds
zero dependencies, keeps the bundle small, and gives full control over every
coordinate and colour, which makes it easy to understand and explain. A library
like Chart.js or Recharts would be justified if the chart needed multiple series,
interactive tooltips, or complex animations.

**Q: How does the history chart scale values to screen positions?**
A: Two scale functions: `xFor(i)` maps the data point's index to an x position
across the plot width, and `yFor(v)` maps a 0–100 value to a y position
(inverted, so 0 is at the bottom). Each point becomes an `(x, y)` pair, joined
into an SVG path for the line and closed down to the axis for the area fill.

## 12. AI contributions & areas requiring independent understanding

- AI generated the scaffold, component skeletons, CSS design system, and this guide.
- **You must independently understand** before the interview: React components,
  props, state, `useEffect`, the fetch/polling flow, the colour rule, and the
  container/presentational split. Re-read §3, §6, §7 and try to explain each
  component's job in your own words.

---

### Phase 1 summary
Foundation laid: Vite + React project, dark design system, reusable component
organisation, and the full dashboard layout (header, summary, district grid,
event log). **Data is placeholder — live API wiring is the next milestone.**
