# Phase 2 Handoff

This note captures the implementation decisions made during Phase 2 so later phases can build on the current dashboard shell without re-deciding the screen structure.

Phase 3 has now been completed. Use [Phase 3 Handoff](./phase-3-handoff.md) as the current implementation reference. This document is retained to preserve the original Phase 2 shell decisions.

## What Phase 2 Delivered

- A full-screen, non-scrolling dashboard shell in `client/src/pages/DashboardPage.tsx`
- A reusable top bar for time, district operations status, status explanation, and quiet source/update context
- Shared UI primitives under `client/src/components/ui/`
- Dashboard-specific wrappers under `client/src/components/dashboard/`
- Static placeholder scaffolding for FMX KPIs, main outage/status surface, weather reserve, alert stack, and footer summaries
- TV-oriented spacing, type scale, and visual hierarchy sized for 1920x1080 passive viewing

## Layout Contract

The dashboard is intentionally fixed and should remain stable as live data is introduced.

- Top bar: highest priority district status and time
- Left rail: FMX KPI cards
- Center panel: large outage / operational surface plus supporting summary modules
- Right rail: weather and alerts/watch-items
- Footer strip: low-priority summary context

Future phases should preserve this regional structure unless there is a clear operational reason to change it.

## UI Decisions To Preserve

- Optimize first for a 65-inch landscape TV, not for desktop interaction patterns
- Avoid scrolling, rotating carousels, filters, or small control-heavy widgets
- Keep typography large and immediately legible from across a room
- Use color semantically and sparingly: normal, watch, action
- Keep metadata quiet and prevent low-value text from competing with primary status
- Prefer calm, stable presentation over decorative motion

## Placeholder Intent

All current values and messages in the dashboard are intentionally fake and static.

- KPI values are placeholders only
- District status text is placeholder only
- Weather is a reserved embed area, not a real widget yet
- Alerts are placeholder severity examples, not calculated incidents
- Source health and last-updated text are placeholders, not live feed health

## Expected Next-Phase Integration Points

- `client/src/services/`: frontend API access for dashboard data
- `server/src/services/`: status calculation, aggregation, alert logic
- `server/src/adapters/`: FMX and other external sources
- `client/src/components/ui/`: continue reusing shared primitives instead of rebuilding panel-specific styling
- `client/src/components/dashboard/`: place dashboard-only wrappers or composed display sections here

## Suggested Phase 3 Focus

- Replace placeholder top-bar status with backend-driven values
- Populate FMX KPI cards from real dashboard summary data
- Define live alert ranking and severity rules
- Introduce weather content into the reserved panel without breaking layout stability
- Populate the center panel with outage or district operations data
