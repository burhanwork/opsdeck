# OpsDeck

A mobile-first infrastructure monitoring and on-call dashboard. Three dark-theme
screens in a phone-width column, built with React + TypeScript and hand-written CSS.

- **Status** — an "all systems operational" banner with 30-day uptime and a list
  of services (health dots, sparklines, p95/lag figures). A simulated live tick
  nudges the sparklines every few seconds.
- **Incident** — INC-2087 detail with error-rate metrics, a 5xx-per-minute bar
  graph, and a timeline. The acknowledge button toggles the incident state and
  drops a new entry onto the timeline.
- **On-call** — a week strip you can tap to change day, primary/backup shift
  cards, upcoming rotations, and the escalation policy.

## Run it

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
npm test         # run the tests
```

## Layout

```
src/
  App.tsx            tab state + screen switch
  theme.css          design tokens and all styling
  data/mock.ts       services, incident, and rotation data
  components/        StatusBar, TabBar, Sparkline, ServiceRow, ShiftCard
  screens/           Status, Incident, Oncall, Settings
```

There's no backend — sample data lives in `src/data/mock.ts` and the live tick is
simulated client-side. The goal is to get the interaction and visual design right.

## Stack

React 19, TypeScript, Vite, Vitest + Testing Library. No UI framework — plain CSS
keeps the whole thing small and easy to read.
