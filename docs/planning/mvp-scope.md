# District Operations Dashboard MVP Scope

## 1. Project Summary

The District Operations Dashboard is a lobby-facing, full-screen display intended to give operations staff and visitors a fast, current view of district facilities status. The MVP will focus on a small set of high-value operational indicators, centered on FMX work order activity, with a limited number of supporting information panels such as weather, outage visibility, district status, and alerts/watch items.

This phase is intended to establish a usable, reliable dashboard foundation with clear scope boundaries. The MVP is not a full operations platform. It is a read-only display product designed to surface key information clearly and consistently on a 65-inch TV.

## 2. Primary Users and Use Case

**Primary users**
- District operations leadership
- Facilities and maintenance staff
- Operations/IT staff responsible for keeping the display running
- Lobby visitors who need a high-level view of current operations status

**Primary use case**
- Provide an at-a-glance operational summary on a continuously running lobby display.
- Help staff quickly assess current work order volume, daily activity, urgent items, and notable conditions without logging into multiple systems.
- Create a shared, visible operational picture for the department.

## 3. Goals of the MVP

- Deliver a stable, readable, full-screen dashboard suitable for unattended display on a 65-inch TV.
- Surface a small, trusted set of operational metrics from FMX.
- Include a limited number of supporting panels that improve situational awareness.
- Establish a clear structure for future expansion without expanding MVP scope.
- Keep the first release simple enough to validate usefulness before adding more systems or automation.

## 4. In-Scope Features for MVP

### Core dashboard experience
- Full-screen dashboard layout designed for display in Chrome on a 65-inch TV.
- Large-format, easy-to-scan presentation suitable for viewing at distance.
- Automatic refresh behavior so the display stays current without manual intervention.
- Read-only experience with no user login or editing workflow on the screen.

### FMX work order metrics
- Open work orders
- New work orders today
- Closed work orders today
- Overdue open work orders
- High-priority or emergency work orders, only if FMX exposes this cleanly and reliably

### Supporting information panels
- Weather widget using district-provided embed code
- Evergy outage map or a simpler outage-related panel, depending on embed feasibility and readability
- Top-bar district operations status indicator
- Alerts/watch-items section for short operational notices or conditions requiring attention

### Basic content and status handling
- Clear timestamp or “last updated” indicator for dashboard freshness
- Reasonable empty/error states when external data is unavailable
- Simple operational status labels that can be understood quickly by non-technical viewers

## 5. Explicitly Out of Scope for MVP

- Two-way workflow actions such as creating, editing, assigning, or closing work orders
- Complex filtering, drill-down, or interactive analytics
- Historical trend analysis, long-range reporting, or executive BI features
- Role-based access control and multi-user application flows
- Mobile, tablet, or general-purpose responsive app experiences beyond the TV display target
- Postgres-backed persistence unless it becomes strictly necessary for MVP operation
- Deep integrations with building automation, door locks, access control, or door sensors
- Automated alerts based on sensor logic such as “door open too long”
- Broad integrations beyond FMX, weather, and outage visibility
- Notification delivery by email, SMS, Teams, or push mechanisms
- Advanced content management system capabilities for non-technical administrators
- High-availability or enterprise monitoring architecture beyond basic operational reliability

## 6. Risks / Unknowns

- FMX API capabilities, rate limits, authentication method, and field consistency may affect what metrics are practical.
- “High priority” or “emergency” work order definitions may not map cleanly from FMX data.
- “New today,” “closed today,” and “overdue” may require business-rule clarification.
- Evergy outage map embedding may be limited by iframe, licensing, display, or usability constraints.
- District-provided weather embed may have layout, branding, or reliability limitations on a full-screen dashboard.
- The district operations status and alerts/watch-items sections may require a clear source of truth and ownership.
- TV/browser runtime behavior, session expiration, and unattended display reliability need validation.
- Network interruptions or third-party service outages could leave parts of the screen stale or empty.

## 7. Assumptions

- The dashboard will run in a dedicated Chrome browser session on a fixed 65-inch lobby display.
- MVP usage is primarily passive viewing, not interaction.
- FMX will be the primary source for operational metrics in the first release.
- District stakeholders can define the business meaning of each metric before build work begins.
- District-provided weather content can be embedded or displayed without custom redevelopment.
- Some form of district-managed status and alerts content source will be available, even if lightweight.
- A simple, manually maintained alerts/watch-items mechanism is acceptable for MVP.
- Initial success depends more on clarity and reliability than on the number of integrations.

## 8. Recommended Implementation Order

1. Confirm business definitions for the FMX metrics and identify exact data fields required.
2. Define the MVP layout and screen regions for TV readability.
3. Validate FMX API access and confirm the minimum viable metric set.
4. Build the core dashboard shell with placeholder data and status states.
5. Implement FMX-driven metrics.
6. Add weather widget integration.
7. Add outage panel integration in the simplest readable form that works reliably.
8. Add district status and alerts/watch-items sections with a lightweight content approach.
9. Test unattended display behavior, refresh behavior, readability, and failure states on the actual TV/browser setup.
10. Conduct stakeholder review and trim anything that threatens MVP reliability or clarity.

## 9. Clear Definition of Success for MVP

The MVP is successful if:
- The dashboard runs reliably full-screen in Chrome on the lobby TV.
- The FMX metrics shown are trusted by operations stakeholders and match agreed definitions.
- Staff can understand current operational conditions within a few seconds of looking at the screen.
- Weather, outage visibility, district status, and alerts add value without overwhelming the display.
- The system is simple enough to support without introducing unnecessary infrastructure or administration burden.
- The MVP creates a stable foundation for later integrations without requiring a redesign of the core concept.
