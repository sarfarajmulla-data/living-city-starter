// ============================================================================
// Level colour logic — shared across every component that colours a metric.
// ============================================================================
//
// The assignment specifies a single, fixed rule for colouring any 0-100 value:
//
//   0 – 39  ->  low    (green)
//   40 – 69 ->  medium (yellow)
//   70 – 100 -> high   (red)
//
// This helper centralises that rule so the dashboard never hard-codes colours
// in multiple places. If the rule ever changes, we change it here only.

/**
 * Returns the level bucket for a 0-100 value.
 * @param {number} value
 * @returns {"low" | "medium" | "high"}
 */
export function levelFor(value) {
  if (value < 40) return "low";
  if (value < 70) return "medium";
  return "high";
}

/**
 * Maps a value to its CSS class suffix (e.g. "low" -> "fill--low").
 * @param {number} value
 * @returns {string}
 */
export function levelClass(value) {
  return `fill--${levelFor(value)}`;
}
