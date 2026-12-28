// SummaryPanel — city-wide statistics: three averages plus the happiness score.
//
// Presentational. It receives the `summary` object from the /api/city response
// ({ avgTraffic, avgPower, avgPollution, happiness }) and renders four
// stat cards. The happiness card is visually distinct (accent colour + a progress
// bar) because it is the headline KPI of the dashboard.
//
// Each value also gets a level-coloured dot so the reader can instantly judge
// the city's state without reading numbers.

import { levelFor } from "../utils/levels.js";

function StatCard({ label, value, level, isHappiness = false }) {
  return (
    <div className={`summary__card ${isHappiness ? "summary__card--happiness" : ""}`}>
      <div className="summary__label">{label}</div>
      <div className="summary__value">
        {value}
        <span className="summary__unit">{isHappiness ? "" : "%"}</span>
      </div>
      {/* A small level-coloured chip communicates low/medium/high at a glance */}
      <div
        className="metric__fill"
        style={{
          width: `${value}%`,
          background: `var(--level-${level})`,
          marginTop: "10px",
        }}
      />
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
