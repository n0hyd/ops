# UI Layout Specification

This file is the current working entry point for UI layout notes.

Detailed planning content from earlier phases is here:

- [Planning Version](./planning/ui-layout-specification.md)

Current implemented dashboard assumptions:

- The production dashboard will remain TV-first, fixed-layout, and optimized for glanceability.
- The current frontend uses a full-screen non-scrolling shell sized for 1920x1080 display.
- Shared UI primitives now exist for panels, KPI cards, alert banners, status badges, section headers, and last-updated labels.
- The screen is currently scaffolded into five visible regions: top status bar, FMX KPI section, main outage / large-status panel, weather plus alerts/watch-items stack, and lower-priority summary strip.
- KPI cards, top-bar operations status, and alerts/watch-items now consume backend-generated summary data.
- Weather and outage sections still include placeholder or partial content pending later integrations.
