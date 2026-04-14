# API Data Contract

This file is the current quick-reference entry point for the implemented dashboard summary contract.

Detailed planning content from earlier phases is here:

- [Planning Version](./planning/api-data-contract-spec.md)

Current implementation baseline:

- The backend exposes `GET /api/dashboard/summary`.
- The implemented payload is a compact dashboard-oriented object, not the older expanded planning example.
- The current fields are:
  - `generatedAt`
  - `status`
  - `statusMessage`
  - `statusSummary`
  - `kpis`
  - `alerts`
  - `outageSummary`
  - `sourceHealth`
- FMX now supplies the KPI values inside `kpis`.
- `status`, `statusMessage`, and `alerts` are now generated in the backend from FMX alert rules plus the overall operations status resolver.
- Phase 5.1 introduces a reusable operations model:
  - overall status remains `normal | watch | action`
  - alert severity is now `info | warning | critical`
  - alerts include a `source`
  - `statusSummary.reasons` provides structured rule inputs for future status derivation
- Phase 5 alert defaults currently live in `server/src/services/fmxAlertRulesService.ts`.
  - overdue open: `warning >= 5`, `critical >= 10`
  - high-priority open: `warning >= 1`, `critical >= 4`
  - open backlog: `warning >= 40`, `critical >= 60`
  - new today: `warning >= 15`, `critical >= 25`
  - FMX stale data: `warning >= 15 minutes`
- Phase 5 status roll-up currently lives in `server/src/services/operationsStatusResolverService.ts`.
  - any `critical` alert => `action`
  - else any `warning` alert => `watch`
  - else `normal`
- Evergy outage summary content is now live and normalized from the KUBRA-backed summary endpoint.
- `outageSummary` currently includes:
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
- `sourceHealth.outageFeed` now reflects the real Evergy/KUBRA summary fetch state for the current dashboard response.
- Weather source health is still placeholder metadata pending a later weather backend phase.
- Frontend components consume this contract through the polling hook and view-model mapper, not by calling source systems directly.

Use the planning document for broader design rationale, but treat the backend/frontend TypeScript types as the source of truth for the current codebase.
