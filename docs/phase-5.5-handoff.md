# Phase 5.5 Handoff

This note captures the implemented state at the end of Phase 5.5 so Phase 6 can start from the cleaned-up TV dashboard rather than the earlier experimental layout passes.

## What Phase 5.5 Changed

- Rebuilt the dashboard into a stable, non-scrolling 16:9 shell intended for `1920x1080`
- Tuned the page for full-screen viewing on a 65-inch TV
- Simplified the top banner so it now carries only district time, operations status, and source health
- Flattened the FMX area into a single horizontal KPI band
- Removed repeated summary content from the lower half of the screen
- Reserved distinct lower zones for outage map, weather, and facilities alerts
- Tightened typography, spacing, card backgrounds, and hierarchy for long-distance readability

## Current Dashboard Zones

- Top banner
  - district date and time
  - overall operations status
  - source health summary and refresh timestamp
- FMX facilities snapshot
  - five horizontal KPI cards:
    - open work orders
    - overdue open
    - high priority open
    - new today
    - closed today
- Outage zone
  - large reserved area for future Evergy outage map content
  - supporting outage summary cards driven by current backend summary fields
- Weather zone
  - reserved widget footprint sized for a future weather embed
  - simple forecast reserve tiles for layout continuity
- Alerts zone
  - concise facilities alert stack
  - currently limited to the most important alert items for TV readability

## What Remains Placeholder Until Phase 6

- live Evergy outage map/embed
- weather widget/embed
- richer outage-specific data beyond the current summary placeholders
- richer weather-specific data beyond the current reserved layout

## Notes For Future Prompts

- Preserve the current four-zone structure beneath the top banner unless there is a deliberate product-level change.
- Treat the FMX KPI band and top banner as anchor regions.
- Favor large typography, restrained card styling, and non-scrolling layouts over dense information.
- The current UI is intentionally production-directed even where the outage and weather areas are still placeholders.

## What Phase 6 Should Implement Next

- Replace the outage reserve with the real Evergy map/integration
- Replace the weather reserve with the real weather widget/integration
- Tune placeholder copy and supporting outage/weather subcontent once live integrations exist
- Continue preserving the 1920x1080 signage-first layout while integrating live external content
