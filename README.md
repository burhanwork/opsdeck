# OpsDeck

A desktop-first incident, monitoring, and on-call command center for platform
teams — the kind of console an SRE lives in during an outage. Dark theme, live
metrics, and a real router with six workspaces. Built with React, TypeScript, and
hand-written CSS; no UI framework and no backend.

## Pages

- **Overview** — a global uptime banner, fleet KPIs, an active-incident strip, and
  a health grid of 14 services. Latencies, error rates, throughput, and sparklines
  tick every few seconds via simulated live jitter.
- **Incidents** — filter by severity and status or search from the top bar; open an
  incident for its full detail: a forward-only lifecycle tracker
  (detected → acknowledged → mitigated → resolved), a 5xx bar graph, an editable
  timeline, impacted services, responders, and a postmortem editor.
- **Monitors** — a synthetic-check table (HTTP, TCP, ping, SSL, keyword) with an
  expandable 90-day uptime bar, plus a validated create-monitor modal.
- **On-call** — a weekly rotation grid across primary and secondary layers, a
  shift-override modal, and the escalation policy ladder.
- **Alerts** — alert rules with live toggles, notification channels
  (Slack / email / webhook), and a firing-history feed.
- **Settings** — team roster, an integrations grid, and API tokens (masked
  `od_live_••••` values you can revoke).

## Architecture

State is immutable and flows through a `useReducer` store; every edit returns a new
object and is persisted to `localStorage`, so postmortems, monitor toggles, alert
rules, and shift overrides survive a reload. Seed data is deterministic — a small
Mulberry32 PRNG keyed off each entity's id — so the dashboard looks the same on
every load, with live jitter layered on top only for display.

```
src/
  main.tsx              router + providers
  App.tsx               app shell (sidebar, top bar, routes)
  lib/
    types.ts            domain model
    seed.ts             deterministic seed data
    uptime.ts           uptime, downtime, and error-budget math  (tested)
    incidentMachine.ts  forward-only incident lifecycle          (tested)
    format.ts           latency / percent / relative-time helpers
    live.ts             live-metric jitter + ticking clock hooks
    rng.ts              seeded PRNG
    storage.ts          localStorage load / save
  store/                reducer, actions, provider, selectors
  components/           Sidebar, TopBar, cards, badges, modal, sparkline…
  pages/                one file per route
  styles/               shell / components / pages CSS
```

## Run it

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
npm test         # run the vitest suite
```

## Tests

`npm test` covers the two pieces of real logic plus the app itself:

- **uptime.test.ts** — averaging, downtime minutes, health thresholds, and error
  budgets, including the blown-budget and empty-window edge cases.
- **incidentMachine.test.ts** — forward-only transitions, immutability, illegal
  backward moves, and note handling.
- **App.test.tsx** — renders the app end to end: the service grid, severity
  filtering, advancing an incident through its lifecycle, and postmortem
  persistence to `localStorage`.

## Stack

React 19, React Router, TypeScript, Vite, Vitest + Testing Library. Plain CSS with
design tokens — no component library.
