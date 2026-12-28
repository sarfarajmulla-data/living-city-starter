// Metric — a single labelled, colour-coded bar for one 0-100 value.
//
// This is a "leaf" component: it has no children and does one small job. It is
// reused for traffic, power and pollution on every district card and in the
// summary, which is exactly why we build it once instead of copying markup.
//
// It is a presentational component: it receives its value and label as props
// and renders them. It does not fetch data or know about the API.
//
// An optional `icon` prop lets the parent (DistrictCard) show a small glyph
// next to the label so each metric is scannable at a glance.

import { levelClass } from "../utils/levels.js";

export default function Metric({ label, value, icon }) {
  // Clamp defensively so a malformed value can't produce a weird width.
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <div className="metric">
      <div className="metric__row">
        <span className="metric__label">
          {icon ? <span className="metric__icon" aria-hidden="true">{icon}</span> : null}
          {label}
        </span>
        <span className={`metric__value metric__value--${levelClass(safeValue).replace("fill--", "")}`}>
          {safeValue}
        </span>
      </div>
      <div className="metric__track">
        {/* The fill width is the percentage value; the colour class is set by
            the 0-39 / 40-69 / 70-100 rule from utils/levels.js. */}
        <span
          className={`metric__fill ${levelClass(safeValue)}`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
