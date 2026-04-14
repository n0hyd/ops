# Phase 6 Handoff

This note captures the implemented state at the end of Phase 6 so future prompts can build on the Evergy outage work without re-discovering the integration details.

## What Phase 6 Implemented

- Added a backend Evergy/KUBRA outage summary adapter and service.
- Integrated the live outage summary into `GET /api/dashboard/summary` with graceful fallback behavior.
- Extended the dashboard outage summary contract with normalized Evergy fields while preserving older `affectedSites` and `customersImpacted` fields for compatibility.
- Replaced the outage panel reserve with a live Evergy outage summary UI.
- Added a best-effort Evergy map iframe embed plus a direct-open fallback link.

## Discovered Summary Endpoint

- `https://kubra.io/data/3d1a7a65-b9e5-4f05-9dfb-546522588745/public/summary-1/data.json`

This is the current primary source for outage summary data. The backend can override it with `EVERGY_SUMMARY_URL` if the provider changes the published path later.

## Normalized Outage Fields Used By The Dashboard

The dashboard-facing outage summary now includes:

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

Backend source files:

- `server/src/adapters/evergy/evergyOutageSummaryClient.ts`
- `server/src/adapters/evergy/evergyOutageSummaryAdapter.ts`
- `server/src/services/evergyOutageSummaryService.ts`
- `server/src/services/dashboardService.ts`

Frontend source files:

- `client/src/types/dashboard.ts`
- `client/src/pages/DashboardPage.tsx`
- `client/src/index.css`

## Map Status

- The map is currently embedded on a best-effort basis from `https://outagemap.evergy.com/`.
- The panel keeps a visible fallback treatment and an `Open Full Map` link because third-party framing behavior may still prevent a reliable in-panel render.
- No city-specific zoom or deep link is implemented yet.

## Known Limitations

- The KUBRA summary endpoint only provides rollup outage summary data, not district-specific site geometry.
- The iframe map may be blank or partially blocked depending on Evergy/KUBRA and downstream provider frame restrictions.
- No persistence, cache, retries, or historical outage storage has been added.
- Weather remains outside the backend integration scope for Phase 6.

## What A Future Weather Phase Should Add

- A weather adapter/service on the backend with a normalized dashboard-facing contract.
- Weather freshness and source health behavior similar to FMX and Evergy.
- Optional forecast or alert summary data for the current TV layout without redesigning the screen.
