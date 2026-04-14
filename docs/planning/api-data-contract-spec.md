# District Operations Dashboard API and Data Contract Specification

## 1. Design Principles for the API

The MVP API should be dashboard-oriented, not vendor-oriented. The frontend should receive a small number of stable, presentation-ready objects without needing to understand FMX-specific fields or multi-step joins.

### Core principles
- Return normalized, dashboard-ready data rather than raw source payloads.
- Prefer one summary endpoint for the main screen.
- Keep field names stable, explicit, and predictable.
- Use consistent enums for status and severity.
- Include freshness and source-health metadata in every meaningful response.
- Allow partial success when one source is degraded.
- Keep contracts easy to consume in React with minimal frontend transformation.
- Reserve vendor-specific detail for internal backend layers, not public API responses.

## 2. Recommended Initial Endpoints for MVP

### `GET /api/health`
Purpose:
- Basic service health check for runtime monitoring.

### `GET /api/dashboard/summary`
Purpose:
- Main dashboard payload for the TV UI.
- Returns overall status, KPI metrics, alerts/watch-items, outage summary, source health, and timestamps.

### `GET /api/dashboard/meta`
Purpose:
- Optional lightweight endpoint for frontend configuration or non-primary metadata.
- Can be omitted in early MVP if not needed.

### Recommendation
For the first usable MVP, `GET /api/dashboard/summary` is the key contract. The other endpoints are supportive and should stay minimal.

## 3. JSON Response Shape for the Main Dashboard Summary Endpoint

### Endpoint
`GET /api/dashboard/summary`

### Response goals
- One payload should support the full initial screen.
- The frontend should not need to call FMX or any external source directly.
- Missing optional panels should return `null` or empty arrays rather than changing the response structure.

### Example JSON

```json
{
  "generatedAt": "2026-04-09T14:32:10Z",
  "lastSuccessfulUpdateAt": "2026-04-09T14:31:55Z",
  "stale": false,
  "overallStatus": {
    "code": "watch",
    "label": "Watch",
    "summary": "Overdue work orders elevated; no districtwide critical outage reported."
  },
  "kpis": [
    {
      "key": "open_work_orders",
      "label": "Open Work Orders",
      "value": 142,
      "status": "normal",
      "trend": null,
      "updatedAt": "2026-04-09T14:31:55Z"
    },
    {
      "key": "new_work_orders_today",
      "label": "New Today",
      "value": 18,
      "status": "normal",
      "trend": null,
      "updatedAt": "2026-04-09T14:31:55Z"
    },
    {
      "key": "closed_work_orders_today",
      "label": "Closed Today",
      "value": 11,
      "status": "normal",
      "trend": null,
      "updatedAt": "2026-04-09T14:31:55Z"
    },
    {
      "key": "overdue_open_work_orders",
      "label": "Overdue",
      "value": 27,
      "status": "watch",
      "trend": null,
      "updatedAt": "2026-04-09T14:31:55Z"
    },
    {
      "key": "high_priority_work_orders",
      "label": "High Priority",
      "value": 3,
      "status": "action_required",
      "trend": null,
      "updatedAt": "2026-04-09T14:31:55Z"
    }
  ],
  "alerts": [
    {
      "id": "alert-fmx-overdue-20260409",
      "source": "fmx",
      "type": "threshold",
      "severity": "watch",
      "title": "Overdue work orders remain elevated",
      "message": "27 open work orders are past due.",
      "status": "active",
      "createdAt": "2026-04-09T14:31:55Z",
      "updatedAt": "2026-04-09T14:31:55Z",
      "expiresAt": null,
      "relatedKeys": ["overdue_open_work_orders"]
    }
  ],
  "outageSummary": {
    "status": "normal",
    "label": "No major outage impact reported",
    "summary": "No district-affecting Evergy outage identified from current source data.",
    "provider": "evergy",
    "updatedAt": "2026-04-09T14:30:00Z",
    "linkUrl": "https://www.evergy.com/outages",
    "embedAvailable": true
  },
  "sourceHealth": [
    {
      "source": "fmx",
      "status": "ok",
      "stale": false,
      "lastSuccessfulFetchAt": "2026-04-09T14:31:55Z",
      "lastAttemptAt": "2026-04-09T14:31:55Z",
      "message": null
    },
    {
      "source": "evergy",
      "status": "degraded",
      "stale": false,
      "lastSuccessfulFetchAt": "2026-04-09T14:30:00Z",
      "lastAttemptAt": "2026-04-09T14:31:40Z",
      "message": "Using fallback outage summary view."
    }
  ],
  "panels": {
    "weather": {
      "enabled": true,
      "mode": "embed"
    },
    "outage": {
      "enabled": true,
      "mode": "summary"
    }
  }
}
```

## 4. JSON Shape for KPI Objects

KPI objects should be simple, flat, and screen-ready.

### KPI shape

```json
{
  "key": "open_work_orders",
  "label": "Open Work Orders",
  "value": 142,
  "status": "normal",
  "trend": null,
  "updatedAt": "2026-04-09T14:31:55Z"
}
```

### Recommended fields

| Field | Type | Required | Notes |
|---|---|---:|---|
| `key` | string | Yes | Stable machine-readable identifier |
| `label` | string | Yes | Display label |
| `value` | number \| string | Yes | Usually numeric; allow string only if later needed |
| `status` | string enum | Yes | `normal`, `watch`, `action_required`, `unknown` |
| `trend` | object \| null | No | Defer for MVP if not used |
| `updatedAt` | string timestamp | Yes | Timestamp of metric freshness |
| `unit` | string | No | Optional later, e.g. `%`, `hrs` |
| `description` | string | No | Optional tooltip/support text, if ever needed |

### MVP guidance
For MVP, keep `trend` nullable and do not require trend semantics yet.

## 5. JSON Shape for Alert Objects

Alerts should represent actionable or watch-worthy conditions, not logs.

### Alert shape

```json
{
  "id": "alert-fmx-overdue-20260409",
  "source": "fmx",
  "type": "threshold",
  "severity": "watch",
  "title": "Overdue work orders remain elevated",
  "message": "27 open work orders are past due.",
  "status": "active",
  "createdAt": "2026-04-09T14:31:55Z",
  "updatedAt": "2026-04-09T14:31:55Z",
  "expiresAt": null,
  "relatedKeys": ["overdue_open_work_orders"]
}
```

### Recommended fields

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | string | Yes | Stable unique identifier |
| `source` | string | Yes | `fmx`, `manual`, `evergy`, future system names |
| `type` | string | Yes | e.g. `threshold`, `manual_notice`, `integration_issue` |
| `severity` | string enum | Yes | `info`, `watch`, `action_required` |
| `title` | string | Yes | Short headline |
| `message` | string | No | One-line supporting detail |
| `status` | string enum | Yes | `active`, `resolved`, `suppressed` |
| `createdAt` | string timestamp | Yes | When alert was first created |
| `updatedAt` | string timestamp | Yes | Last evaluation/update time |
| `expiresAt` | string timestamp \| null | No | Optional for temporary/manual alerts |
| `relatedKeys` | string[] | No | Related KPI or domain keys |

### MVP guidance
Only `active` alerts need to be returned in the MVP summary response unless there is a strong reason to include resolved items.

## 6. JSON Shape for Source Health Objects

Source health objects should help the frontend show degraded or stale conditions without leaking low-level implementation detail.

### Source health shape

```json
{
  "source": "fmx",
  "status": "ok",
  "stale": false,
  "lastSuccessfulFetchAt": "2026-04-09T14:31:55Z",
  "lastAttemptAt": "2026-04-09T14:31:55Z",
  "message": null
}
```

### Recommended fields

| Field | Type | Required | Notes |
|---|---|---:|---|
| `source` | string | Yes | Source identifier |
| `status` | string enum | Yes | `ok`, `degraded`, `error`, `disabled` |
| `stale` | boolean | Yes | Whether data is beyond freshness target |
| `lastSuccessfulFetchAt` | string timestamp \| null | Yes | Null if never fetched successfully |
| `lastAttemptAt` | string timestamp \| null | Yes | Most recent fetch attempt |
| `message` | string \| null | No | Human-readable summary for UI |
| `latencyMs` | number | No | Optional later for ops/debug |
| `freshnessSeconds` | number | No | Optional later if useful |

## 7. JSON Shape for Outage Summary Objects

The outage panel should be summarized in a dashboard-friendly way even if the underlying display method changes later.

### Outage summary shape

```json
{
  "status": "normal",
  "label": "No major outage impact reported",
  "summary": "No district-affecting Evergy outage identified from current source data.",
  "provider": "evergy",
  "updatedAt": "2026-04-09T14:30:00Z",
  "linkUrl": "https://www.evergy.com/outages",
  "embedAvailable": true
}
```

### Recommended fields

| Field | Type | Required | Notes |
|---|---|---:|---|
| `status` | string enum | Yes | `normal`, `watch`, `action_required`, `unknown` |
| `label` | string | Yes | Short panel headline |
| `summary` | string | No | Short supporting context |
| `provider` | string | Yes | Usually `evergy` for MVP |
| `updatedAt` | string timestamp \| null | Yes | Freshness of outage data |
| `linkUrl` | string \| null | No | Optional reference link |
| `embedAvailable` | boolean | Yes | Whether an embed panel is usable |
| `affectedSitesCount` | number | No | Optional future field |
| `panelMode` | string | No | Future: `embed`, `summary`, `map`, `external` |

### Nullability guidance
If outage data is unavailable, return `outageSummary: null` only if the panel is fully disabled. If the panel exists but has degraded data, return an object with `status: "unknown"` plus a clear label/message.

## 8. Guidelines for Timestamps, Status Enums, Severity Enums, and Naming Consistency

### Timestamps
- Use ISO 8601 UTC strings.
- Prefer full timestamps like `2026-04-09T14:31:55Z`.
- Do not return local-time-formatted display strings from the API.
- Let the frontend decide whether to render local time or relative freshness.

### Status enums
Use a small stable set.

#### Recommended status enum for operational state
- `normal`
- `watch`
- `action_required`
- `unknown`

#### Recommended source health enum
- `ok`
- `degraded`
- `error`
- `disabled`

#### Recommended alert status enum
- `active`
- `resolved`
- `suppressed`

### Severity enums
Use severity only for alerts, not interchangeably with source-health status.

#### Recommended severity enum
- `info`
- `watch`
- `action_required`

### Naming consistency
- Use `camelCase` for JSON field names.
- Use `snake_case` only for stable machine keys if desired, such as KPI identifiers.
- Keep keys explicit: `lastSuccessfulFetchAt` is better than `lastSuccess`.
- Prefer domain names over source names in public payloads where possible.
- Avoid abbreviations unless universally understood.

## 9. Which Fields Are Required vs Optional

### Main summary response

| Field | Required | Notes |
|---|---:|---|
| `generatedAt` | Yes | Response generation time |
| `lastSuccessfulUpdateAt` | Yes | Last time summary data was successfully assembled |
| `stale` | Yes | Summary-level freshness flag |
| `overallStatus` | Yes | Always present |
| `kpis` | Yes | Empty array if unavailable |
| `alerts` | Yes | Empty array if none |
| `outageSummary` | No | Nullable if not enabled in MVP |
| `sourceHealth` | Yes | Empty array only if absolutely unavailable |
| `panels` | No | Useful but not mandatory |

### Overall status object

| Field | Required | Notes |
|---|---:|---|
| `code` | Yes | `normal`, `watch`, `action_required`, `unknown` |
| `label` | Yes | Human-readable version |
| `summary` | No | Optional supporting sentence |

### KPI object

| Field | Required |
|---|---:|
| `key` | Yes |
| `label` | Yes |
| `value` | Yes |
| `status` | Yes |
| `updatedAt` | Yes |
| `trend` | No |
| `unit` | No |
| `description` | No |

### Alert object

| Field | Required |
|---|---:|
| `id` | Yes |
| `source` | Yes |
| `type` | Yes |
| `severity` | Yes |
| `title` | Yes |
| `status` | Yes |
| `createdAt` | Yes |
| `updatedAt` | Yes |
| `message` | No |
| `expiresAt` | No |
| `relatedKeys` | No |

### Source health object

| Field | Required |
|---|---:|
| `source` | Yes |
| `status` | Yes |
| `stale` | Yes |
| `lastSuccessfulFetchAt` | Yes |
| `lastAttemptAt` | Yes |
| `message` | No |
| `latencyMs` | No |
| `freshnessSeconds` | No |

### Outage summary object

| Field | Required |
|---|---:|
| `status` | Yes |
| `label` | Yes |
| `provider` | Yes |
| `updatedAt` | Yes |
| `embedAvailable` | Yes |
| `summary` | No |
| `linkUrl` | No |
| `affectedSitesCount` | No |
| `panelMode` | No |

## 10. How the API Should Evolve Later for Trends/History Without Breaking MVP Clients

The MVP contract should evolve by additive change, not by restructuring existing fields.

### Recommended evolution approach
- Keep `GET /api/dashboard/summary` stable.
- Add new optional fields rather than renaming or removing MVP fields.
- Add new endpoints for history/trends instead of overloading summary payloads excessively.

### Recommended future endpoints
- `GET /api/dashboard/trends`
- `GET /api/dashboard/history`
- `GET /api/alerts`
- `GET /api/sources/health`

### Example future trend shape

```json
{
  "metricKey": "open_work_orders",
  "range": "7d",
  "points": [
    { "timestamp": "2026-04-03T00:00:00Z", "value": 135 },
    { "timestamp": "2026-04-04T00:00:00Z", "value": 141 },
    { "timestamp": "2026-04-05T00:00:00Z", "value": 138 }
  ]
}
```

### Compatibility rules
- Never change the meaning of existing enum values.
- Never replace arrays with objects or vice versa in existing fields.
- Never remove required MVP fields without versioning.
- Only introduce new optional fields or new endpoints.
- If a breaking change ever becomes necessary, version the route explicitly, such as `/api/v2/dashboard/summary`.

## Recommended Contract Summary

The MVP API should center on one stable summary payload that gives the frontend everything it needs to render the dashboard without knowing FMX details. The contract should stay flat, predictable, and explicit, with strong freshness metadata and graceful support for partial failures. Future history and trend support should be added through optional fields and new endpoints, not by destabilizing the MVP summary response.
