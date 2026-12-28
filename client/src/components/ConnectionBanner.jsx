// ConnectionBanner — shown when the backend is unreachable.
//
// Designed to satisfy a mandatory requirement: when the server can't be
// reached, show a visible "connection lost" banner while keeping the last
// known city data on screen. It is rendered conditionally by App only when the
// connection is down, so when it's hidden the layout is unaffected.
//
// `message` lets us show a precise reason (e.g. the server's error text) while
// still communicating the core state clearly.

export default function ConnectionBanner({ message }) {
  return (
    <div className="banner banner--warning" role="alert">
      <span className="banner__icon" aria-hidden="true">
        ⚠️
      </span>
      <span>
        <strong>Connection lost</strong>
        {message ? ` — ${message}` : " — retrying automatically…"}
      </span>
    </div>
  );
}
