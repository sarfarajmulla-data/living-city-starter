// DistrictCard — one district: name, power-off state, event badge (with live
// elapsed duration), three metrics, and the three action buttons.
//
// Presentational component. It receives:
//   - district      : the district object from /api/city
//   - onAction(id, action) : callback (provided by App) to perform an action
//   - busyAction    : { districtId, action } for the in-flight request, or null
//   - flashKeys     : map of district id -> flash counter
//
// Visual rules:
//   - powerOn === false  -> "is-power-off" (dark, dashed, dimmed) styling
//   - activeEvent != null -> pulsing badge with type + live elapsed duration
//   - flashKey change     -> brief highlight animation after a successful action
//   - the in-flight action's button is disabled; plant_trees is also disabled
//     when the district has no power (backend restriction).

import { useEffect, useState } from "react";
import Metric from "./Metric.jsx";
import { useNow } from "../hooks/useNow.js";

const ACTIONS = [
  { id: "add_bus", label: "Add Bus" },
  { id: "plant_trees", label: "Plant Trees" },
  { id: "toggle_power", label: "Toggle Power" },
];

// Format an elapsed duration (ms) as a compact "Xm Ys" or "Ys" string.
function formatDuration(ms) {
  if (ms < 0) ms = 0;
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export default function DistrictCard({ district, onAction, wired = true, busyAction, flashKeys }) {
  const { name, id, traffic, power, pollution, powerOn, activeEvent } = district;

  // useNow() returns a timestamp that updates every second, so the elapsed
  // duration below re-renders and ticks without needing a full data refresh.
  const now = useNow(1000);
  const flashKey = flashKeys?.[id] ?? 0;
  const [flashing, setFlashing] = useState(false);

  // When the flash counter for this district changes, play the flash animation
  // once, then stop. This is what "briefly highlight the district" looks like.
  useEffect(() => {
    if (flashKey === 0) return;
    setFlashing(true);
    const t = setTimeout(() => setFlashing(false), 600);
    return () => clearTimeout(t);
  }, [flashKey]);

  const isBusy = busyAction?.districtId === id;

  return (
    <article
      className={`district-card ${powerOn ? "" : "is-power-off"} ${flashing ? "is-flash" : ""}`}
    >
      <div className="district-card__head">
        <div>
          <div className="district-card__name">{name}</div>
          <div className="district-card__id">{id}</div>
        </div>
        <div className="district-card__badges">
          {powerOn ? null : (
            <span className="badge badge--off" title="District has no power">
              ⏻ Power Off
            </span>
          )}
          {activeEvent ? (
            <span
              className="badge badge--event"
              title={`Active event: ${activeEvent.type}`}
            >
              ● {activeEvent.type === "TRAFFIC_JAM" ? "Traffic Jam" : "Power Outage"}
              {activeEvent.startedAt
                ? ` · ${formatDuration(now - activeEvent.startedAt)}`
                : ""}
            </span>
          ) : null}
        </div>
      </div>

      <div className="district-card__metrics">
        <Metric label="Traffic" value={traffic} icon="🚦" />
        <Metric label="Power" value={power} icon="⚡" />
        <Metric label="Pollution" value={pollution} icon="🍃" />
      </div>

      <div className="district-card__actions">
        {ACTIONS.map((a) => {
          // Disable the in-flight action button, and plant_trees when no power.
          const disabled =
            isBusy || (a.id === "plant_trees" && !powerOn);
          return (
            <button
              key={a.id}
              type="button"
              className={`btn ${isBusy && busyAction?.action === a.id ? "btn--primary" : ""}`}
              disabled={!wired || disabled}
              title={
                !wired
                  ? "Wired in the next milestone"
                  : a.id === "plant_trees" && !powerOn
                  ? "Cannot plant trees without power"
                  : isBusy
                  ? "Request in progress…"
                  : `Run ${a.id}`
              }
              onClick={() => wired && !disabled && onAction && onAction(id, a.id)}
            >
              {isBusy && busyAction?.action === a.id ? "⏳ " : ""}
              {a.label}
            </button>
          );
        })}
      </div>
    </article>
  );
}
