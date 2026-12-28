// Header — the sticky top bar with branding and a live connection indicator.
//
// Presentational component. `connected` controls the status dot and label:
//   - connected === null  -> "Initialising" (we haven't confirmed yet)
//   - connected === true  -> "Live" (green, pulsing)
//   - connected === false -> "Offline" (red)
//
// The dot is purely visual here; the real connection state lives in App and is
// passed down, so the Header never fetches anything itself.

export default function Header({ connected }) {
  let statusLabel = "Initialising";
  let dotClass = "";

  if (connected === true) {
    statusLabel = "Live";
    dotClass = "is-live";
  } else if (connected === false) {
    statusLabel = "Offline";
    dotClass = "is-down";
  }

  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo" aria-hidden="true">
          🏙️
        </div>
        <div className="header__titles">
          <h1>The Living City</h1>
          <p>Smart-City Operations Dashboard</p>
        </div>
      </div>

      <div className="header__status">
        <span className={`header__dot ${dotClass}`} />
        {statusLabel}
      </div>
    </header>
  );
}
