// DistrictGrid — a responsive 2x2 grid of DistrictCard components.
//
// A simple layout wrapper. It maps the districts array to DistrictCard,
// forwarding the action callback and the flash key so each card can flash
// independently after a successful action. Keeping the grid separate from the
// cards makes both reusable and easy to test.

import DistrictCard from "./DistrictCard.jsx";

export default function DistrictGrid({ districts, onAction, wired = true, busyAction, flashKeys }) {
  return (
    <section className="district-grid" aria-label="Districts">
      {districts.map((d) => (
        <DistrictCard
          key={d.id}
          district={d}
          onAction={onAction}
          wired={wired}
          busyAction={busyAction}
          flashKeys={flashKeys}
        />
      ))}
    </section>
  );
}
