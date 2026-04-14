# Phase 5 Handoff

This note captures the implemented state at the end of Phase 5 so Phase 6 can begin from the real alert/status code rather than the earlier placeholder assumptions.

## What Phase 5 Delivered

- A reusable operations model in `server/src/types/operations.ts`
- A dashboard alert contract that includes `id`, `title`, `message`, `severity`, `source`, `reportedAt`, and optional `metadata`
- A centralized FMX alert rules service in `server/src/services/fmxAlertRulesService.ts`
- A centralized overall operations status resolver in `server/src/services/operationsStatusResolverService.ts`
- Dashboard summary composition that now derives `status`, `statusMessage`, `statusSummary`, and `alerts` from backend services instead of placeholder content
- Frontend rendering that continues to consume the summary endpoint with only minor type/mapping adjustments

## Current FMX Alert Rules

The FMX alert rules are metric-based and intentionally simple.

- `overdueOpen`
  - `warning >= 5`
  - `critical >= 10`
- `highPriorityOpen`
  - `warning >= 1`
  - `critical >= 4`
- `openWorkOrders`
  - `warning >= 40`
  - `critical >= 60`
- `newToday`
  - `warning >= 15`
  - `critical >= 25`
- FMX source health
  - `critical` when unavailable
  - `warning` when degraded
  - `warning` when last successful sync is at least 15 minutes old

These thresholds are default starting values only. They should be treated as tuning inputs once the district has observed live behavior over time.

## Current Status Roll-Up

- Any active `critical` alert => overall status `action`
- Else any active `warning` alert => overall status `watch`
- Else overall status `normal`

The status message is intentionally short for the TV top bar:

- Prefer the highest-priority active alert title when one exists
- Otherwise fall back to concise operational messages such as:
  - `All systems within expected thresholds`
  - `FMX maintenance data unavailable`
  - `FMX maintenance source degraded`

## Current Dashboard Summary Behavior

- `GET /api/dashboard/summary` remains the frontend contract entry point.
- KPI values are live from FMX.
- `alerts` are now generated from FMX KPI values plus FMX source health.
- `status` and `statusMessage` are now generated from the active alert set.
- `statusSummary.reasons` contains structured rule output for future extension.
- If FMX metrics fail, the endpoint still returns the existing dashboard shape with fallback KPI values, but the alert/status fields still go through the same rule and resolver pipeline.

## What Remains Mocked Or Partial

- `outageSummary`
- `sourceHealth.outageFeed`
- `sourceHealth.weather`
- weather panel content
- outage provider integration
- authentication, persistence, and deployment concerns

## What Phase 6 Should Likely Do

- Tune FMX alert thresholds based on real district operating ranges
- Add outage and weather integrations
- Add richer FMX alert context, such as site-aware or category-aware rules
- Revisit backlog semantics so operational backlog concepts are clearer than FMX-native open counts alone
- Consider lightweight resilience improvements only if live FMX behavior justifies them
