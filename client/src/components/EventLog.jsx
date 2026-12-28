// EventLog — the scrollable list of recent events, newest first.
//
// Presentational. `events` is the array from /api/events (accumulated by App).
// Each entry is styled by its `type`:
//   - ACTION   -> cyan dot
//   - EVENT    -> amber dot
//   - RESOLVED -> green dot
//
// We render newest-first by reversing the server order (the server returns
// oldest-first for ?since= queries and the latest 50 otherwise; reversing
// gives the "newest first" the assignment requires).

const TYPE_DOT = {
  ACTION: "event-log__dot--action",
  EVENT: "event-log__dot--event",
  RESOLVED: "event-log__dot--resolved",
};

function formatTime(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function EventLog({ events }) {
  const ordered = [...events].reverse(); // newest first

  return (
    <section className="panel" aria-label="Event log">
      <div className="panel__head">
        <span className="panel__title">📜 Event Log</span>
        <span className="muted-note">{ordered.length} entries</span>
      </div>
      <div className="event-log">
        <ul className="event-log__list">
          {ordered.length === 0 ? (
            <li className="event-log__empty">No events yet.</li>
          ) : (
            ordered.map((e) => (
              <li key={e.id} className="event-log__item">
                <span className={`event-log__dot ${TYPE_DOT[e.type] || ""}`} />
                <span className="event-log__msg">{e.message}</span>
                <span className="event-log__time">{formatTime(e.timestamp)}</span>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
}
