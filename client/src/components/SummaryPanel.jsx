// SummaryPanel — city-wide statistics: three averages plus the happiness score.
//
// Presentational. It receives the `summary` object from the /api/city response
// ({ avgTraffic, avgPower, avgPollution, happiness }) and renders four stat
// cards. The happiness card is visually distinct (accent colour + a progress
// bar) because it is the headline KPI of the dashboard.
//
// Each card shows: the label, the big value, a level-coloured status pill
// (Low / Medium / High), and a clean progress bar that fills to the value.

import { levelFor } from "../utils/levels.js";

// Human-readable label for each level bucket.
const LEVEL_LABEL = { low: "Low", medium: "Medium", high: "High" };

function StatCard({ label, value, level, isHappiness = false }) {
  // Clamp defensively so the bar width and colour never go out of range.
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className={`summary__card ${isHappiness ? "summary__card--happiness" : ""}`}>
      <div className="summary__label">{label}</div>

      <div className="summary__value-row">
        <span className="summary__value">
          {safeValue}
          <span className="summary__unit">{isHappiness ? "" : "%"}</span>
        </span>
        {/* Level status pill — colour + text so it's never colour-only */}
        <span className={`summary__status summary__status--${level}`}>
          {LEVEL_LABEL[level]}
        </span>
      </div>

      {/* Clean progress bar that fills to the value, coloured by level */}
      <div className="summary__bar">
        <span
          className="summary__bar-fill"
          style={{ width: `${safeValue}%`, background: `var(--level-${level})` }}
        />
      </div>
    </div>
  );
}

export default function SummaryPanel({ summary }) {
  if (!summary) return null;

  return (
    <section className="summary" aria-label="City-wide statistics">
      <StatCard label="Avg Traffic" value={summary.avgTraffic} level={levelFor(summary.avgTraffic)} />
      <StatCard label="Avg Power" value={summary.avgPower} level={levelFor(summary.avgPower)} />
      <StatCard label="Avg Pollution" value={summary.avgPollution} level={levelFor(summary.avgPollution)} />
      <StatCard
        label="City Happiness"
        value={summary.happiness}
        level={levelFor(summary.happiness)}
        isHappiness
      />
    </section>
  );
}
