# District Operations Dashboard

This repository now contains the Phase 6 implementation of a district operations dashboard that runs full-screen in Chrome on a 65-inch TV in a school district operations office.

The current system delivers a calm, TV-first dashboard with live FMX-backed maintenance KPI metrics, backend-generated FMX alerts, a backend-resolved overall district operations status, and a live Evergy outage summary sourced from KUBRA. The outage panel now includes live summary fields plus a best-effort embedded Evergy outage map with a direct-open fallback link.

## Project Structure

```text
.
|- client/   React + Vite + TypeScript + Tailwind frontend
|- server/   Node.js + Express + TypeScript backend
|- docs/     planning artifacts and phase handoff notes
|- .editorconfig
|- .gitignore
|- .prettierrc.json
|- package.json
\- README.md
```

### Key folders

- `client/src/pages/` contains page-level screens such as the dashboard.
- `client/src/layouts/` contains reusable layout wrappers for TV-first screens.
- `client/src/services/` contains frontend fetching and API-to-UI mapping logic.
- `client/src/hooks/` contains reusable polling and data-state hooks.
- `server/src/routes/` stays thin and only registers endpoints.
- `server/src/controllers/` handles request/response orchestration.
- `server/src/services/` contains dashboard summary generation, FMX metric composition, alert rules, and status roll-up logic.
- `server/src/adapters/` contains FMX and future external system integrations.

## Basic Setup

1. Install root tooling:
   `npm install`
2. Install frontend dependencies:
   `cd client && npm install`
3. Install backend dependencies:
   `cd ../server && npm install`
4. Copy env templates for local development:
   `client/.env.example` -> `client/.env`
   `server/.env.example` -> `server/.env`

The project is designed to be straightforward in VS Code: open the repo root, use one terminal for `client/`, one for `server/`, and build new features inside the existing folder boundaries.

## Run Locally

From the repo root:

- Frontend dev server: `npm run client:dev`
- Backend dev server: `npm run server:dev`
- Frontend build: `npm run client:build`
- Backend build: `npm run server:build`
- Full build: `npm run build`
- Type checks: `npm run typecheck`

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:3001/api/health`
- Backend dashboard summary: `http://localhost:3001/api/dashboard/summary`

## Environment Notes

Frontend:

- `VITE_API_BASE_URL` points the client at the backend API during development.

Backend:

- `PORT` controls the Express port.
- `NODE_ENV` controls the runtime environment name.
- `FMX_BASE_URL` is the FMX tenant base URL, for example `https://usd260.gofmx.com`.
- `FMX_API_EMAIL` is the dedicated FMX API account email.
- `FMX_API_PASSWORD` is the dedicated FMX API account password.
- `FMX_MODULE` defaults to `maintenance`.
- `EVERGY_SUMMARY_URL` overrides the default KUBRA outage summary endpoint if Evergy changes its published source.

Important:

- Put the backend env file at `server/.env`, not `server/src/.env`.
- In local development, the Vite dev server proxies `/api` to `http://localhost:3001`, so `client/.env` is optional unless you want to override the backend URL.

## Current Phase

Phase 6 provides:

- a full-screen dashboard UI optimized for 1920x1080 TV display
- a stable non-scrolling 16:9 page shell intended for a 65-inch wall display
- a simplified top banner with district time, overall operations status, and source health
- a horizontal FMX facilities KPI band for open work orders, overdue open, high priority open, new today, and closed today
- dedicated lower dashboard zones for the Evergy outage panel, embedded Perry Weather widget, and current facilities alerts
- darker page chrome with slightly lighter cards, larger typography, and cleaner spacing for long-distance readability
- a Node + Express summary endpoint at `/api/dashboard/summary`
- a modular FMX adapter under `server/src/adapters/fmx/`
- a modular Evergy adapter under `server/src/adapters/evergy/`
- live FMX-backed KPI calculation for open work orders, new today, closed today, overdue open, and high-priority open
- live Evergy outage summary fetch/normalize logic using the discovered KUBRA summary endpoint
- a centralized FMX alert rules service in `server/src/services/fmxAlertRulesService.ts`
- a centralized overall operations status resolver in `server/src/services/operationsStatusResolverService.ts`
- backend-generated `status`, `statusMessage`, `statusSummary`, and `alerts` values in the dashboard summary response
- backend-generated `outageSummary` values with graceful fallback when Evergy is unavailable
- a frontend data service and polling hook that refresh every 30 seconds
- API-driven rendering for KPI cards, top-bar status, alerts, source health, outage summary text, and outage panel state
- loading, background refresh, error, and stale-data handling that keep the screen operationally calm

Phase 6 still keeps these areas mocked or partially mocked:

- site-level FMX incident enrichment beyond metric-based alerts
- authentication
- a database
- deployment or CI/CD setup
- backend weather integration beyond the current widget area and health placeholder

## Current UI Zones

- Top banner: district time, district operations status, and source health
- FMX snapshot band: five horizontal facilities KPI cards from the backend summary
- Outage zone: live Evergy summary cards, outage state banner, and a best-effort embedded map with direct-open fallback
- Weather zone: embedded Perry Weather widget
- Alerts zone: concise facilities alert stack driven by backend alert data

The frontend is currently tuned for development at `1920x1080` and intended to be viewed full-screen on a 65-inch TV. Layout choices prioritize fixed regions, large typography, and non-scrolling readability over dense detail.

## Phase 5 Alert And Status Engine

### FMX metrics used

- `openWorkOrders`
- `newToday`
- `closedToday`
- `overdueOpen`
- `highPriorityOpen`

### Default FMX alert thresholds

These are first-pass defaults and should be treated as tuning inputs, not permanent operational policy.

- overdue open work orders: `warning >= 5`, `critical >= 10`
- high-priority open work orders: `warning >= 1`, `critical >= 4`
- overall open work order backlog: `warning >= 40`, `critical >= 60`
- new work orders today: `warning >= 15`, `critical >= 25`
- FMX source staleness: `warning >= 15 minutes since last successful sync`

### Status roll-up logic

- any `critical` alert => overall status `action`
- else any `warning` alert => overall status `watch`
- else overall status `normal`

The top-bar `statusMessage` uses the highest-priority active alert title when possible, falling back to short operational messages such as `All systems within expected thresholds` or `FMX maintenance data unavailable`.

## Current Summary Contract

The backend summary response is intentionally compact and dashboard-oriented. Current key fields are:

- `generatedAt`
- `status`
- `statusMessage`
- `statusSummary`
- `kpis`
- `alerts`
- `outageSummary`
- `sourceHealth`

Alert objects now include:

- `id`
- `title`
- `message`
- `severity`
- `source`
- `reportedAt`
- optional `metadata`

Frontend components consume this contract through the polling hook and view-model mapper, not by calling source systems directly.

`outageSummary` now includes these dashboard-facing fields:

- `affectedSites`
- `customersImpacted`
- `totalOutages`
- `affectedCustomers`
- `affectedCustomerPercentage`
- `activeCustomerPercentage`
- `pageMode`
- `generatedAt`
- `sourceStatus`
- `status`
- `summary`
- `lastUpdatedAt`

## Data Flow

1. The browser loads `client/src/pages/DashboardPage.tsx`.
2. `useDashboardData` polls `GET /api/dashboard/summary` using `VITE_API_BASE_URL`.
3. The backend route/controller delegates to `server/src/services/dashboardService.ts`.
4. `dashboardService` calls `server/src/services/fmxMetricsService.ts` for live FMX KPI values.
5. `dashboardService` calls `server/src/services/evergyOutageSummaryService.ts` for the live Evergy outage summary.
6. `dashboardService` calls `server/src/services/fmxAlertRulesService.ts` to convert KPIs and FMX source health into active alerts.
7. `dashboardService` calls `server/src/services/operationsStatusResolverService.ts` to convert active alerts into one overall district operations status and top-bar message.
8. The service returns the dashboard summary contract in `server/src/types/dashboard.ts`.
9. The frontend maps the response into presentation-friendly props in `client/src/services/dashboardViewModel.ts`.
10. Presentation components render the dashboard without performing their own fetching.

## FMX Integration

- FMX transport logic lives under `server/src/adapters/fmx/`.
- Included request types are centralized in `server/src/adapters/fmx/fmxMaintenanceConfig.ts`.
- Raw FMX request shapes live in `server/src/adapters/fmx/fmxMaintenanceTypes.ts`.
- Tenant filtering and day-window helpers live in `server/src/services/fmxMaintenanceNormalization.ts`.
- KPI composition lives in `server/src/services/fmxMetricsService.ts`.
- FMX alert thresholds and metric-rule evaluation live in `server/src/services/fmxAlertRulesService.ts`.

Tenant-specific FMX rules currently implemented:

- FMX `openWorkOrders` uses FMX-native `statuses=Open` filtering with the `FMX-Total-Count` header, not a local `workflowStatus === "Active"` count, because tenant data can leave finalized records marked active in workflow terms.
- Overdue and high-priority backlog logic now pulls only FMX-native `statuses=Open` records, then applies local due-date and priority filtering.
- `closedToday` uses `resolvedFromDate` / `resolvedToDate` plus `FMX-Total-Count`.
- `newToday` uses `fromDate` / `toDate` to bound the FMX pull, then local filtering on `createdTimeUtc`.
- `createdFromDate` / `createdToDate` are intentionally not used.

## Source Health

- `sourceHealth.fmx` reports whether the live FMX KPI refresh succeeded for the current summary and also feeds the FMX unavailable/stale alert rules.
- `sourceHealth.outageFeed` reports whether the Evergy/KUBRA outage summary succeeded for the current summary and also drives the outage panel state.
- `sourceHealth.weather` is currently a placeholder health indicator for the reserved weather panel.

## Evergy Outage Integration

Discovered summary endpoint:

- `https://kubra.io/data/3d1a7a65-b9e5-4f05-9dfb-546522588745/public/summary-1/data.json`

Implementation notes:

- Transport and normalization are separated under `server/src/adapters/evergy/`.
- The dashboard only exposes normalized outage summary fields, not the full vendor payload.
- The frontend attempts to embed `https://outagemap.evergy.com/` in the outage panel.
- If the map is blocked, blank, or unreliable in-frame, the panel remains usable and includes an `Open Full Map` link.

Known limitations:

- The Evergy map embed is best-effort and may be affected by third-party framing behavior or downstream Google/KUBRA assets.
- No city-specific deep link or forced zoom is implemented yet.
- No persistence, retries, or cache layer is added for outage data.

## Next Phase Preview

A future weather phase would likely add:

- backend weather source integration rather than health placeholder metadata only
- weather-specific summary fields for the dashboard summary API
- weather freshness and degraded-state handling similar to FMX and Evergy
- UI polish for the weather zone while preserving the current TV-first layout

## Planning Docs

Earlier planning work remains available in `docs/planning/`:

- [MVP Scope](./docs/planning/mvp-scope.md)
- [Architecture Blueprint](./docs/planning/architecture-blueprint.md)
- [UI Layout Specification](./docs/planning/ui-layout-specification.md)
- [API and Data Contract Specification](./docs/planning/api-data-contract-spec.md)

Implementation handoff notes:

- [Phase 2 Handoff](./docs/phase-2-handoff.md)
- [Phase 3 Handoff](./docs/phase-3-handoff.md)
- [Phase 4 Handoff](./docs/phase-4-handoff.md)
- [Phase 5 Handoff](./docs/phase-5-handoff.md)
- [Phase 5.5 Handoff](./docs/phase-5.5-handoff.md)
- [Phase 6 Handoff](./docs/phase-6-handoff.md)
