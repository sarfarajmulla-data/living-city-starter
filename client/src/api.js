// ============================================================================
// API client — the single place the frontend talks to the backend.
// ============================================================================
//
// Every network call in the app goes through the functions in this file. Keeping
// them here means:
//   1. The server base URL lives in exactly one place.
//   2. Components never deal with raw fetch() / URLs — they just call a
//      named function and get data (or an error) back.
//   3. If the backend changes, we adapt it here and nothing else breaks.
//
// The backend (server/index.js) runs at http://localhost:4000 and is reached
// through the Vite proxy configured in vite.config.js, so we use relative
// "/api" paths. This is real integration code; it is wired into the UI in the
// next milestone.

const API_BASE = "/api";

/**
 * Perform a fetch and normalise the result into a consistent shape.
 * Throws an Error carrying a readable message on any failure (network error,
 * non-2xx status, or a server error body).
 *
 * @param {string} path - API path, e.g. "/city"
 * @param {RequestInit} [options]
 * @returns {Promise<any>} parsed JSON response
 */
async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch (err) {
    // Network-level failure: server unreachable, DNS, etc.
    throw new Error("Network error: could not reach the server.");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Invalid / empty JSON body.
  }

  if (!res.ok) {
    // Server errors arrive as { error: "message" }.
    const message =
      (data && data.error) || `Request failed with status ${res.status}.`;
    throw new Error(message);
  }

  return data;
}

/** GET /api/city — all districts and the city summary. */
export function fetchCity() {
  return request("/city");
}

/** GET /api/city/history?limit=N — recent summary readings (oldest first). */
export function fetchHistory(limit = 20) {
  return request(`/city/history?limit=${limit}`);
}

/**
 * POST /api/districts/:id/action — perform one of add_bus / plant_trees /
 * toggle_power on a district.
 * @param {string} districtId
 * @param {string} action
 * @returns {Promise<{ok: boolean, message: string}>}
 */
export function performAction(districtId, action) {
  return request(`/districts/${encodeURIComponent(districtId)}/action`, {
    method: "POST",
    body: JSON.stringify({ action }),
  });
}

/**
 * GET /api/events?since=<timestamp> — log entries after `since` (oldest first).
 * Omit `since` to get the latest 50 events.
 * @param {number} [since]
 */
export function fetchEvents(since) {
  const query = since ? `?since=${since}` : "";
  return request(`/events${query}`);
}
