# Phase 3 Handoff

This note captures the implemented state at the end of Phase 3 so Phase 4 can begin from the real codebase instead of the earlier planning assumptions.

## What Phase 3 Delivered

- A backend `GET /api/dashboard/summary` endpoint returning structured mock dashboard data
- Backend summary types in `server/src/types/dashboard.ts`
- Backend mock summary generation in `server/src/services/dashboardService.ts`
- A frontend fetch service in `client/src/services/dashboardService.ts`
- A reusable polling hook in `client/src/hooks/useDashboardData.ts`
- A frontend view-model mapper in `client/src/services/dashboardViewModel.ts`
- API-driven rendering for KPI cards, alerts, top-bar status, outage summary text, and source health
- Calm handling for loading, background refresh, error, and stale-data conditions

## Current Backend Contract

The live Phase 3 summary payload includes:

- `generatedAt`
- `status`
- `statusMessage`
- `kpis`
  - `openWorkOrders`
  - `newToday`
  - `closedToday`
  - `overdueOpen`
  - `highPriorityOpen`
- `alerts`
- `outageSummary`
- `sourceHealth`

This is the contract the frontend currently expects. Phase 4 should extend it carefully rather than replacing it casually.

## Data Flow

1. `DashboardPage` calls `useDashboardData`.
2. The hook fetches the summary immediately and polls every 30 seconds.
3. The backend route/controller stays thin and delegates to the dashboard service.
4. The backend service returns structured mock data.
5. The frontend view-model maps API fields into presentation props.
6. UI components render only props and do not fetch directly.

## What Is Still Mocked

- FMX data and credentials
- Weather content
- Outage provider integration
- Real alert rule evaluation
- Any durable storage or history

## What Phase 4 Should Add

- An FMX adapter under `server/src/adapters/`
- Real KPI calculations from FMX work orders
- Real district status derivation from FMX-backed conditions
- Real alert generation from agreed FMX business rules
- Updated docs for FMX authentication, field mapping, and edge cases

## Guardrails To Preserve

- Keep route handlers thin.
- Keep backend source integration inside adapters and services.
- Keep frontend fetching in hooks/services.
- Keep UI components presentation-focused.
- Preserve the existing dashboard layout unless there is a strong operational reason to change it.
