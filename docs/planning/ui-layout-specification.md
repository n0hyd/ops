# District Operations Dashboard UI Layout Specification

## 1. Design Goals for a TV-Based Operations Dashboard

The dashboard should communicate current operational conditions within a few seconds of viewing. It is a passive, glanceable display, not a workstation UI. Every layout and styling decision should support distance readability, rapid scanning, and stable presentation over time.

### Primary design goals
- Make the current operational state understandable at a glance.
- Prioritize the most actionable information visually.
- Keep the screen readable from across a lobby or operations room.
- Present a small number of high-value elements rather than many low-value details.
- Use stable layout regions so viewers learn where to look.
- Avoid anything that suggests interaction or requires training.

## 2. Current Phase 2 Screen Layout Divided Into Major Regions

Use a fixed, non-scrolling 16:9 layout designed for a 1920x1080 display. The implemented Phase 2 screen is divided into five major regions.

### Region A: Top status bar
A full-width horizontal bar across the top of the screen with district time, primary district operations status, a short status explanation, and quiet update/source context.

### Region B: Left FMX KPI rail
A vertical stack of high-visibility FMX KPI cards for district facilities work order metrics.

### Region C: Center operational surface
A large central panel reserved for outage map content, district incident visualization, or other large-format operational status information, plus a supporting summary row beneath it.

### Region D: Right situational rail
A stacked right-side column containing the weather reserve panel and the alerts/watch-items panel.

### Region E: Bottom summary strip
A lower-priority horizontal area for trends, source health, district facilities summary, and other quiet context.

## 3. What Content Belongs in Each Region

### Region A: Top status bar
- District operations status
- Current time
- Current date
- Optional short district/site label
- Optional small indicator for dashboard freshness or system health

This region should answer: "What is the overall status right now?"

### Region B: Left FMX KPI rail
- Open work orders
- New work orders today
- Closed work orders today
- Overdue open work orders

This is the main facilities heartbeat of the dashboard and should be the most immediately legible numeric content outside the top status region.

### Region C: Center operational surface
- Large outage map or outage placeholder surface
- Large district-wide operational status treatment
- Summary modules for active outages, priority incident callout, and affected facilities

This region is the visual center of gravity of the screen and should be readable across the room without relying on fine detail.

### Region D: Right situational rail
- Weather panel with district-provided embed or simplified summary
- Alerts/watch-items list with a small count of ranked operational notices

These panels provide situational context without overpowering the KPI and main-status content.

### Region E: Bottom summary strip
- Small trend summary
- Source health summary
- District facilities rollup
- Future-ready placeholder for other low-priority metrics

This area should remain visually quiet and should be removable without harming the core dashboard.

## 4. Relative Visual Priority of Each Region

### Highest priority
- Region A: Top status bar
- Region B: FMX KPI rail
- Region C: Center operational surface

These areas communicate system state and action relevance.

### Medium priority
- Region D: Right situational rail

These add operational context but are not the primary story unless conditions are abnormal.

### Lowest priority
- Region E: Bottom summary strip

These support the screen without competing with the main operational message.

## 5. Typography and Spacing Recommendations for 1080p Display

Typography should be large, simple, and highly legible at distance. The dashboard should use a restrained scale with strong hierarchy rather than many font sizes.

### Recommended type hierarchy
- Top status / critical status label: very large and bold
- KPI values: largest numeric text on the screen
- KPI labels: medium-large and highly readable
- Panel headings: medium-large, strong weight
- Alert body text: medium, short lines only
- Footer/meta text: small but still readable from several feet away

### Practical sizing guidance for 1920x1080
- KPI numbers should be large enough to read quickly from across the room
- Standard body text should not drop into "desktop UI" sizing
- Avoid compressed text blocks and avoid fitting too much per panel

### Spacing guidance
- Use generous outer margins around the full screen
- Use clear separation between major regions
- Use consistent panel padding throughout
- Leave enough white space so the screen feels intentional, not crowded
- Prefer fewer items with more breathing room over more items with tighter packing

## 6. Color/Status Guidance for Normal, Watch, and Action-Required States

Use a restrained neutral base palette with strong contrast. Reserve high-saturation colors for operational meaning only.

### Normal
- Neutral/dark text on light panels or light text on dark panels, depending on overall theme
- Calm accent color for standard informational emphasis
- No flashing or glowing effects

### Watch
- Amber or yellow family
- Use for emerging issues, backlog pressure, or conditions worth monitoring
- Should feel noticeable but not alarming

### Action required
- Red family
- Use for overdue/critical states, outage concerns, or urgent operational issues
- Should stand out clearly and sparingly

### Additional guidance
- Green should be used carefully and only when it adds value, not as decoration
- Avoid using color alone; pair it with text labels or icons
- Keep the number of semantic colors limited and consistent across panels

## 7. Guidelines for Alert Presentation

Alerts should be concise, ranked, and visually distinct from static dashboard content.

### Alert rules
- Show only a small number of current alerts/watch-items at once
- Prefer short, plain-language statements
- Put the most urgent item first
- Separate informational notices from action-oriented alerts
- Avoid long descriptions, logs, or paragraphs
- Avoid scrolling lists in MVP

### Recommended alert structure
- Status level
- Short title
- One-line supporting context if necessary

### Good alert behavior
- Stable ordering
- Consistent severity styling
- Clear distinction between "watch" and "act now"

## 8. Guidelines for Empty/Loading/Error States

The screen should never look broken or abandoned.

### Loading state
- Use calm placeholders or a clear "loading current data" treatment
- Keep layout structure visible during loading
- Avoid spinner-heavy presentation

### Empty state
- Use explicit, reassuring language such as no current alerts or no outage issues reported
- Empty should still look intentional and complete

### Error state
- Keep the panel visible with a concise source issue message
- Preserve other working regions if only one source fails
- Show stale timestamps where relevant
- Avoid technical stack traces or API jargon on screen

## 9. Recommendations for Minimizing Distraction While Keeping the Screen Informative

- Keep the layout fixed and predictable.
- Avoid animation except for subtle transitions during refresh.
- Do not rotate carousels, auto-advance panels, or cycle through views in MVP.
- Avoid scrolling text, marquee effects, and blinking status treatments.
- Limit decorative elements that do not add operational value.
- Use embeds carefully so they do not visually dominate the screen.
- Prevent frequent layout shifts when values update.
- Keep the number of simultaneous messages low enough that the main story remains obvious.

A good dashboard should feel calm under normal conditions and only become visually louder when something truly needs attention.

## 10. Simple Text Wireframe of the Screen Layout

```text
+----------------------------------------------------------------------------------+
| TIME / DATE | DISTRICT OPERATIONS STATUS | UPDATE CONTEXT / SOURCE HEALTH        |
+----------------------------------------------------------------------------------+
|                |                                               |                 |
|   FMX KPI      |       LARGE OUTAGE / STATUS SURFACE           |    WEATHER      |
|   CARD STACK   |                                               |    RESERVE      |
|                |-----------------------------------------------|-----------------|
|                | ACTIVE OUTAGES | INCIDENT | AFFECTED SITES    | ALERT STACK     |
+----------------------------------------------------------------------------------+
| TRENDS COMING SOON | SOURCE HEALTH SUMMARY | DISTRICT FACILITIES SUMMARY         |
+----------------------------------------------------------------------------------+
```

## Recommended MVP Layout Summary

The MVP should center the screen around three things: overall district status, FMX KPIs, and the large operational surface in the center of the display. Weather and alerts should provide context without competing for dominance. Lower-priority summary content should remain intentionally quiet so the dashboard stays useful, readable, and disciplined as a first release.
