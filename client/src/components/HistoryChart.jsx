// HistoryChart — a dependency-free SVG line chart of city metrics over time.
//
// Bonus feature: uses GET /api/city/history, which returns an array of
// { timestamp, avgTraffic, avgPower, avgPollution, happiness } (oldest first).
//
// This is a presentational component: it receives the `data` array from App
// and renders it. It owns only one piece of local UI state — which metric is
// selected — because that's about how to view the data, not where the data
// comes from.
//
// Why SVG instead of a chart library (Chart.js / Recharts)?
//   - Zero extra dependencies, keeping the footprint minimal.
//   - The chart is simple (one line + area + axes), so hand-drawn SVG is
//     clear, fully controllable, and easy to understand/interview.

import { useState } from "react";

// The four metrics the server records in history, with a display colour that
// matches their meaning (happiness = accent, pollution = red, etc.).
const METRICS = [
  { id: "happiness", label: "Happiness", color: "var(--accent)" },
  { id: "avgPollution", label: "Pollution", color: "var(--level-high)" },
  { id: "avgTraffic", label: "Traffic", color: "var(--level-medium)" },
  { id: "avgPower", label: "Power", color: "var(--level-low)" },
];

// Chart geometry (SVG viewBox units). The SVG scales to its container width.
const VB_W = 600;
const VB_H = 200;
const PAD = { top: 18, right: 18, bottom: 30, left: 38 };

function formatTime(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function HistoryChart({ data }) {
  const [metric, setMetric] = useState("happiness");
  const active = METRICS.find((m) => m.id === metric) ?? METRICS[0];

  // Extract the selected metric's values, clamped to 0-100.
  const values = data.map((d) => Math.max(0, Math.min(100, Number(d[metric]) || 0)));
  const n = values.length;

  // Scale functions: map index -> x, value (0-100) -> y (inverted, 0 at bottom).
  const plotW = VB_W - PAD.left - PAD.right;
  const plotH = VB_H - PAD.top - PAD.bottom;
  const xFor = (i) => PAD.left + (n <= 1 ? plotW / 2 : (plotW * i) / (n - 1));
  const yFor = (v) => PAD.top + plotH * (1 - v / 100);

  const points = values.map((v, i) => `${xFor(i).toFixed(1)},${yFor(v).toFixed(1)}`);
  const linePath = points.length ? `M ${points.join(" L ")}` : "";
  const bottomY = (PAD.top + plotH).toFixed(1);
  const areaPath = points.length
    ? `${linePath} L ${xFor(n - 1).toFixed(1)},${bottomY} L ${xFor(0).toFixed(1)},${bottomY} Z`
    : "";

  const latestValue = n ? values[n - 1] : 0;
  const latestX = n ? xFor(n - 1) : 0;
  const latestY = n ? yFor(latestValue) : 0;

  return (
    <section className="panel chart-panel" aria-label="City metric history">
      <div className="panel__head">
        <span className="panel__title">📈 History</span>
        <div className="chart__controls" role="group" aria-label="Select metric">
          {METRICS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`chart__toggle ${metric === m.id ? "is-active" : ""}`}
              style={metric === m.id ? { borderColor: m.color, color: m.color } : {}}
              onClick={() => setMetric(m.id)}
              aria-pressed={metric === m.id}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="chart__body">
        {n === 0 ? (
          <div className="chart__empty">Collecting history…</div>
        ) : (
          <>
            <svg
              className="chart__svg"
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label={`${active.label} over the last ${n} readings`}
            >
              {/* Gradient used for the area fill under the line */}
              <defs>
                <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={active.color} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={active.color} stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines + y-axis labels at 0, 50, 100 */}
              {[0, 50, 100].map((v) => {
                const y = yFor(v);
                return (
                  <g key={v}>
                    <line
                      x1={PAD.left}
                      y1={y}
                      x2={VB_W - PAD.right}
                      y2={y}
                      className="chart__grid"
                    />
                    <text
                      x={PAD.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="chart__axis-label"
                    >
                      {v}
                    </text>
                  </g>
                );
              })}

              {/* Filled area under the line */}
              <path d={areaPath} fill="url(#chartFill)" />

              {/* The line itself */}
              <path
                d={linePath}
                fill="none"
                stroke={active.color}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />

              {/* Latest point marker */}
              {n > 0 && (
                <circle
                  cx={latestX}
                  cy={latestY}
                  r="4"
                  fill={active.color}
                  stroke="var(--bg-elevated)"
                  strokeWidth="2"
                />
              )}

              {/* X-axis: first and last timestamps */}
              {n > 0 && (
                <>
                  <text
                    x={xFor(0)}
                    y={VB_H - 8}
                    textAnchor="start"
                    className="chart__axis-label"
                  >
                    {formatTime(data[0].timestamp)}
                  </text>
                  <text
                    x={xFor(n - 1)}
                    y={VB_H - 8}
                    textAnchor="end"
                    className="chart__axis-label"
                  >
                    {formatTime(data[n - 1].timestamp)}
                  </text>
                </>
              )}
            </svg>

            {/* Current value readout */}
            <div className="chart__value">
              <span className="chart__value-num" style={{ color: active.color }}>
                {latestValue}
              </span>
              <span className="chart__value-label">{active.label} · now</span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
