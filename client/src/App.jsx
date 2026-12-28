// ============================================================================
// App — the root component and the dashboard layout (Milestone 2: live data).
// ============================================================================
//
// App is the "container" component. It now owns:
//   - the live city data (districts + summary) from GET /api/city,
//   - the live event log from GET /api/events,
//   - polling (city every 2s; events on the same cadence),
//   - connection state (online / offline) and the retry banner,
//   - district action requests and their per-district busy state,
//   - the "flash" highlight after a successful action.
//
// Layout (top to bottom):
//   Header             — brand + connection status
//   (ConnectionBanner) — shown only when offline
//   SummaryPanel       — city-wide averages + happiness
//   DistrictGrid       — the four district cards
//   EventLog           — recent events, newest first
//
// Data flow: the API module (src/api.js) does the network calls and returns
// data (or throws an Error). App stores the result in React state and passes
// slices down as props to the presentational components, which never fetch
// themselves. This one-way flow keeps components reusable and testable.

import { useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import ConnectionBanner from "./components/ConnectionBanner.jsx";
import SummaryPanel from "./components/SummaryPanel.jsx";
import HistoryChart from "./components/HistoryChart.jsx";
import DistrictGrid from "./components/DistrictGrid.jsx";
import EventLog from "./components/EventLog.jsx";
import { fetchCity, fetchEvents, fetchHistory, performAction } from "./api.js";

// How often to poll the backend, in milliseconds. The assignment requires
// polling /api/city every 2 seconds.
const CITY_POLL_MS = 2000;

// History is a trend view, so it refreshes less often than the live city data.
const HISTORY_POLL_MS = 5000;

export default function App() {
  // ---- Live data state ----------------------------------------------------
  // `city` holds the last successful /api/city response (or null before the
  // first successful load). `events` holds the accumulated event log.
  // `history` holds the recent summary readings for the bonus trend chart.
  const [city, setCity] = useState(null);
  const [events, setEvents] = useState([]);
  const [history, setHistory] = useState([]);

  // ---- Application state ---------------------------------------------------
  // `loading` is true only for the very first load (no city data yet). Once we
  // have data it becomes false, so later poll failures keep the old data on
  // screen instead of flashing a full-page loading state.
  const [loading, setLoading] = useState(true);

  // `connected` tracks connectivity: null = unknown/first load, true = online,
  // false = connection lost. Drives the header dot and the banner.
  const [connected, setConnected] = useState(null);
  const [connError, setConnError] = useState("");

  // `actionError` holds the most recent action error message (success messages
  // are transient and handled separately).
  const [actionError, setActionError] = useState("");

  // `busy` records which district+action is currently in flight, so the matching
  // button can be disabled while the request is pending.
  const [busy, setBusy] = useState(null); // { districtId, action }

  // `flashKeys` maps district id -> a number. Bumping the number for a district
  // triggers the flash animation on its card.
  const [flashKeys, setFlashKeys] = useState({});

  // We keep the newest event timestamp in a ref so the event-polling effect can
  // ask the server for only events created after it, avoiding duplicates.
  const lastEventTsRef = useRef(0);

  // eventsRef mirrors `events` for use inside the polling closure without
  // needing `events` in the dependency array (which would restart the timer).
  const eventsRef = useRef(events);
  useEffect(() => {
    eventsRef.current = events;
  }, [events]);

  // ---- Poll city data every 2 seconds ------------------------------------
  // useEffect runs this effect once on mount, then again whenever its
  // dependency array changes. With an empty dependency array it runs once and
  // its cleanup runs when the component unmounts — which is how we stop polling.
  useEffect(() => {
    let cancelled = false; // guards against state updates after unmount

    async function poll() {
      try {
        const data = await fetchCity();
        if (cancelled) return;
        setCity(data);
        setLoading(false);
        setConnected(true);
        setConnError("");
      } catch (err) {
        if (cancelled) return;
        // On failure: keep whatever city data we already have on screen, mark
        // the connection as lost, and store the error for the banner.
        setConnected(false);
        setConnError(err.message || "Could not reach the server.");
        // `loading` stays false once we have data, so the last known city
        // remains visible instead of being replaced by a skeleton.
        setLoading(false);
      }
    }

    // Fetch immediately, then repeat every CITY_POLL_MS.
    poll();
    const id = setInterval(poll, CITY_POLL_MS);

    // Cleanup: clear the interval so polling stops when App unmounts. This is
    // essential to avoid setting state on an unmounted component (and to not
    // keep making network calls after the user navigates away).
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  // ---- Poll new events every 2 seconds -----------------------------------
  // We ask the server for events created after the newest one we already have
  // (`?since=<timestamp>`). New entries are merged onto the front; existing
  // entries are preserved so the log accumulates without duplicating.
  useEffect(() => {
    let cancelled = false;

    async function pollEvents() {
      try {
        const since = lastEventTsRef.current || undefined;
        const fresh = await fetchEvents(since);
        if (cancelled) return;

        // Deduplicate defensively by id: keep existing entries, append any
        // genuinely new ones (server returns oldest-first).
        const existingIds = new Set(eventsRef.current.map((e) => e.id));
        const added = fresh.filter((e) => !existingIds.has(e.id));
        if (added.length > 0) {
          // Newest timestamp wins, used for the next `since`.
          added.forEach((e) => {
            if (e.timestamp > lastEventTsRef.current) {
              lastEventTsRef.current = e.timestamp;
            }
          });
          setEvents((prev) => [...prev, ...added]);
        }
      } catch {
        // Event polling is best-effort; a failure here doesn't break the city
        // view, and the next poll retries. We deliberately don't toggle the
        // connection banner on event-fetch failures — city polling is the
        // source of truth for connectivity.
      }
    }

    pollEvents();
    const id = setInterval(pollEvents, CITY_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  // ---- Poll city history for the trend chart -----------------------------
  // The history endpoint returns the last N summary readings (oldest first).
  // We replace the whole array each poll — it's a rolling window, not an
  // accumulation, so there's nothing to deduplicate. Failures are ignored;
  // the chart keeps the last good data and the next poll retries.
  useEffect(() => {
    let cancelled = false;

    async function pollHistory() {
      try {
        const data = await fetchHistory(30);
        if (!cancelled) setHistory(data);
      } catch {
        /* best-effort; keep last good history */
      }
    }

    pollHistory();
    const id = setInterval(pollHistory, HISTORY_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  // ---- Handle a district action ------------------------------------------
  // Called by DistrictCard when a button is clicked.
  async function handleAction(districtId, action) {
    // Prevent duplicate / overlapping requests for the same district+action.
    if (busy) return;
    setActionError("");
    setBusy({ districtId, action });

    try {
      const result = await performAction(districtId, action);
      // result is { ok: true, message: "..." } on success.
      // Briefly flash the district and refresh city data immediately so the
      // card reflects the change without waiting for the next poll.
      setFlashKeys((prev) => ({ ...prev, [districtId]: (prev[districtId] || 0) + 1 }));
      // Refresh city now; the next scheduled poll will continue the cycle.
      fetchCity()
        .then(setCity)
        .catch(() => {
          /* ignore refresh failure; next poll will recover */
        });
    } catch (err) {
      // Failure: show the server's message (e.g. "No power in Industrial" or
      // "Unknown action ..."). The city data is not changed.
      setActionError(err.message || "Action failed.");
    } finally {
      setBusy(null);
    }
  }

  // ---- Derived data passed to children ------------------------------------
  const districts = city?.districts ?? [];
  const summary = city?.summary ?? null;

  return (
    <div className="app">
      <Header connected={connected} />

      <main className="main">
        {connected === false && (
          <ConnectionBanner message={connError} />
        )}

        {actionError && (
          <div className="banner banner--warning" role="alert" style={{ marginTop: "12px" }}>
            <span className="banner__icon" aria-hidden="true">⚠️</span>
            <span>{actionError}</span>
          </div>
        )}

        {/* Initial loading: full-page skeleton until first data arrives. */}
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <SummaryPanel summary={summary} />
            <HistoryChart data={history} />
            <DistrictGrid
              districts={districts}
              wired
              onAction={handleAction}
              busyAction={busy}
              flashKeys={flashKeys}
            />
            <EventLog events={events} />
          </>
        )}
      </main>
    </div>
  );
}

// LoadingSkeleton — a lightweight placeholder shown on first load, before we
// have any city data. It matches the dashboard's dark visual language.
function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div className="summary">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="summary__card">
            <div className="skeleton" style={{ height: "14px", width: "60%" }} />
            <div className="skeleton" style={{ height: "34px", width: "50%", marginTop: "12px" }} />
          </div>
        ))}
      </div>
      <div className="district-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="district-card" style={{ height: "220px" }}>
            <div className="skeleton" style={{ height: "18px", width: "40%" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "16px" }}>
              {Array.from({ length: 3 }).map((_, j) => (
                <div key={j} className="skeleton" style={{ height: "18px" }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
