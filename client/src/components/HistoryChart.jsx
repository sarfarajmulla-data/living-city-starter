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
//
// NOTE on SVG text colour: SVG text defaults to BLACK fill if no fill is
// applied. We set `fill` explicitly on every <text> element (and via CSS) so
// the labels are always clearly visible against the dark card.

import { useState } from "react";

// The four metrics the server records in history, with a display colour that
// matches their meaning (happiness = accent, pollution = red, etc.).
const METRICS = [
  { id: "happiness", label: "Happiness", color: "#22d3ee" },
  { id: "avgPollution", label: "Pollution", color: "#ef4444" },
  { id: "avgTraffic", label: "Traffic", color: "#eab308" },
  { id: "avgPower", label: "Power", color: "#22c55e" },
];

// Chart geometry (SVG viewBox units). The SVG scales to its container width.
const VB_W = 600;
const VB_H = 200;
const PAD = { top: 20, right: 18, bottom: 32, left: 40 };

// Explicit, bright fill colours for SVG text so they never default to black.
const AXIS_FILL = "#9fb0c9"; // var(--text-muted) — clearly visible on dark
const GRID_STROKE = "rgba(120, 160, 220, 0.16)";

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
  const minValue = n ? Math.min(...values) : 0;
  const maxValue = n ? Math.max(...values) : 0;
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
              style={
                metric === m.id
                  ? { borderColor: m.color, color: m.color, background: `${m.color}1a` }
                  : {}
              }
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
                      stroke={GRID_STROKE}
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                    <text
                      x={PAD.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill={AXIS_FILL}
                      fontSize="11"
                      fontFamily="var(--font-mono), monospace"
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
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />

              {/* Data point markers */}
              {values.map((v, i) => (
                <circle
                  key={i}
                  cx={xFor(i)}
                  cy={yFor(v)}
                  r={i === n - 1 ? 4 : 2.5}
                  fill={active.color}
                  stroke="var(--bg-elevated)"
                  strokeWidth="1.5"
                />
              ))}

              {/* Latest value label above the last point */}
              {n > 0 && (
                <text
                  x={latestX}
                  y={latestY - 10}
                  textAnchor="middle"
                  fill={active.color}
                  fontSize="12"
                  fontWeight="700"
                >
                  {latestValue}
                </text>
              )}

              {/* X-axis: first and last timestamps */}
              {n > 0 && (
                <>
                  <text
                    x={xFor(0)}
                    y={VB_H - 10}
                    textAnchor="start"
                    fill={AXIS_FILL}
                    fontSize="10"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {formatTime(data[0].timestamp)}
                  </text>
                  <text
                    x={xFor(n - 1)}
                    y={VB_H - 10}
                    textAnchor="end"
                    fill={AXIS_FILL}
                    fontSize="10"
                    fontFamily="var(--font-mono), monospace"
                  >
                    {formatTime(data[n - 1].timestamp)}
                  </text>
                </>
              )}
            </svg>

            {/* Summary strip: latest / min / max */}
            <div className="chart__stats">
              <div className="chart__stat">
                <span className="chart__stat-label">Now</span>
                <span className="chart__stat-value" style={{ color: active.color }}>
                  {latestValue}
                </span>
              </div>
              <div className="chart__stat">
                <span className="chart__stat-label">Low</span>
                <span className="chart__stat-value chart__stat-value--muted">{minValue}</span>
              </div>
              <div className="chart__stat">
                <span className="chart__stat-label">High</span>
                <span className="chart__stat-value chart__stat-value--muted">{maxValue}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
