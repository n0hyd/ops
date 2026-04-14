# Phase 4 Handoff

This note captures the implemented state at the end of Phase 4. It is preserved for historical context; the current implementation has advanced through Phase 5.

## What Phase 4 Delivered

- An FMX client and configuration layer in `server/src/adapters/fmx/`
- Environment-based FMX credentials and module configuration in `server/src/config/env.ts`
- A maintenance request adapter for FMX request options and maintenance request queries
- Centralized included request type IDs and labels for this district
- Normalization helpers for in-scope filtering, local-day filtering, operationally open checks, and overdue checks
- Live FMX-backed KPI calculation for:
  - `openWorkOrders`
  - `newToday`
  - `closedToday`
  - `overdueOpen`
  - `highPriorityOpen`
- Dashboard summary integration that preserves the existing frontend contract and degrades gracefully when FMX fails

## Current FMX Rules

- Included request types are defined in `server/src/adapters/fmx/fmxMaintenanceConfig.ts`.
- Repeated `requestTypeIDs` query parameters are required for FMX maintenance requests in this tenant.
- `openWorkOrders` intentionally uses FMX-native `statuses=Open` plus `FMX-Total-Count` to match the FMX UI count.
- Operationally open helper logic still uses `workflowStatus === "Active"` for backlog-style calculations such as overdue and high-priority open.
- `closedToday` uses `resolvedFromDate` / `resolvedToDate` and reads `FMX-Total-Count`.
- `newToday` avoids `createdFromDate` / `createdToDate`; it uses `fromDate` / `toDate` for a bounded pull and then filters locally on `createdTimeUtc`.
- `resolutionTimeUtc` is the primary resolved signal for same-day closed logic.

## Current Dashboard Behavior

- The frontend still consumes `GET /api/dashboard/summary` with the same overall response shape.
- KPI values are live from FMX.
- `sourceHealth.fmx` reports whether the current summary used a successful live FMX KPI refresh.
- `status`, `statusMessage`, `alerts`, `outageSummary`, `sourceHealth.outageFeed`, and `sourceHealth.weather` still contain mocked or placeholder content.
- If FMX fails, the endpoint returns the existing dashboard shape with fallback KPI values instead of throwing a hard failure.

## Setup Notes

- Backend env file location is `server/.env`.
- Required FMX env vars:
  - `FMX_BASE_URL`
  - `FMX_API_EMAIL`
  - `FMX_API_PASSWORD`
  - `FMX_MODULE`
- `FMX_MODULE` currently defaults to `maintenance`.
- In local development, Vite proxies `/api` to `http://localhost:3001`.

## What Phase 5 Should Likely Do

- Replace mocked alert logic with FMX-driven alert generation
- Replace the mocked district status message with rule-driven status derivation
- Revisit backlog metrics so operational backlog concepts are clearly separated from the FMX-native open count
- Add outage and weather integrations
- Consider lightweight caching or further resilience only if real FMX performance requires it
