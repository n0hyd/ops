# Architecture Blueprint

This file is the current quick-reference entry point for the implemented repository architecture.

Detailed planning content from earlier phases is here:

- [Planning Version](./planning/architecture-blueprint.md)

Current implementation baseline:

- The repo uses a simple `client/` and `server/` split with no database.
- The backend owns the dashboard summary contract, FMX metric composition, FMX alert generation, and overall operations status roll-up.
- FMX integration is isolated under `server/src/adapters/fmx/`.
- Tenant-specific normalization and filtering rules live in `server/src/services/fmxMaintenanceNormalization.ts`.
- Dashboard KPI calculation lives in `server/src/services/fmxMetricsService.ts`.
- Dashboard alert rules live in `server/src/services/fmxAlertRulesService.ts`.
- Dashboard status resolution lives in `server/src/services/operationsStatusResolverService.ts`.
- The frontend polls the backend summary endpoint and maps API data into presentation props.
- UI components remain presentation-focused and do not fetch directly.
- Weather and outage providers are still deferred to future adapter work.
