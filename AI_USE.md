# AI_USE.md — AI Assistance Transparency

> This document records how AI tools were used in building The Living City, and
> which parts **you** should understand independently so you can defend the project
> in a technical interview. AI-assisted development is permitted for this
> recruitment; the goal is transparency and genuine understanding, not merely
> generated code.

## Summary

AI was used as a **development partner and code generator** to scaffold the
project, write the component structure, the CSS design system, the API client, and
the documentation. You are the reviewer and decision-maker.

## What AI produced (Phase 1 — Foundation)

| Area | AI contribution | Your role |
|---|---|---|
| Project scaffold | `package.json`, `vite.config.js`, `index.html`, `main.jsx` | Review & run |
| Design system | `src/index.css` (all tokens, styles) | Review the visual result |
| Components | `Header`, `ConnectionBanner`, `SummaryPanel`, `DistrictGrid`, `DistrictCard`, `Metric`, `EventLog` | Understand each component's responsibility |
| API client | `src/api.js` (fetch wrappers) | Learn the client-server flow |
| Utilities | `src/utils/levels.js` (colour rule) | Verify the 0–39 / 40–69 / 70–100 logic |
| Placeholder data | `src/data/placeholder.js` (layout-only sample) | Know it is NOT live data |
| Documentation | `LEARNING_GUIDE.md`, `README.md`, this file | Read, question, personalise |

## What AI did NOT do

- AI did **not** modify anything in `server/` (the provided backend is untouched).
- AI did **not** invent API behaviour — all endpoints and response shapes are taken
  directly from the provided `server/index.js` and the assignment README.
- AI did **not** wire live data in Phase 1 — the UI uses clearly-marked
  placeholder data; real API integration is the next milestone.

## Areas requiring your independent understanding (interview-critical)

You should be able to explain, in your own words, **without the AI**:

1. **React components & JSX** — what a component is and how JSX compiles to
   component calls.
2. **Props & one-way data flow** — how data moves from parent to child.
3. **`useState` and `useEffect`** — state management and side effects (introduced
   properly in the next milestone when polling is wired).
4. **The Vite proxy** — why `/api/*` is forwarded to `localhost:4000` and why we
   don't hard-code the backend URL.
5. **The colour rule** — why 0–39 is green, 40–69 yellow, 70–100 red, and where it
   is defined.
6. **Container vs presentational components** — why we split them and the benefit
   for wiring real data later.
7. **The fetch/polling model** — how the client repeatedly requests `/api/city`,
   and how connection-loss handling should work.

## How to use this with the LEARNING_GUIDE

`LEARNING_GUIDE.md` contains a learning-status table. Move concepts from
"Explained" to "Practised" / "Independently demonstrated" only when **you** have
actually done them or can explain them back confidently.

## Recommendation

Before the interview, re-read the code in `client/src/`, trace the data flow from
`App.jsx` down to each component, and practise explaining the architecture and the
design decisions above. Understanding the structure now will make the later
milestones (live polling, actions, error recovery) far easier to absorb.
