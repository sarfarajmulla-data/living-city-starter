// ============================================================================
// useNow — a small hook that returns a "now" timestamp that refreshes on a
// regular interval.
// ============================================================================
//
// Why this exists: an active event's elapsed duration is `Date.now() - startedAt`.
// That number changes every second, so the card must re-render periodically to
// keep the displayed duration ticking — without waiting for a city poll. This
// hook centralises that ticking so any component can show a live duration.
//
// It returns a Date object that updates every `intervalMs` (default 1000ms).
// The interval is cleaned up automatically when the component unmounts.

import { useEffect, useState } from "react";

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
