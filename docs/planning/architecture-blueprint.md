# District Operations Dashboard Architecture Blueprint

## 1. Recommended Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- TypeScript
- `react-router` only if more than one internal view is needed; otherwise keep single-screen app structure

### Backend
- Node.js
- Express
- TypeScript
- Native `fetch` or a small HTTP client for external API calls
- `node-cron` or a simple timed polling service only if scheduled refresh logic is needed server-side

### Infrastructure / runtime
- Chrome in full-screen or kiosk mode on the display device
- Environment-based configuration for API credentials and feature flags
- Optional reverse proxy only if needed for deployment simplicity

### Persistence
- No database in the initial MVP by default
- Postgres reserved for later phases if history, caching, acknowledgements, or alert state become necessary

## 2. Why This Stack Is Appropriate

This stack is appropriate because it is simple, common, and easy to evolve in small increments. React + Vite + Tailwind gives a fast development loop and a clean path to a readable TV-first UI. Node + Express is sufficient for a lightweight aggregation layer between FMX and the dashboard without introducing unnecessary platform complexity.

It also fits the way the project will be built. Codex works better when the system is modular, file boundaries are clear, and each feature can be added as a small vertical slice. This stack supports that well without forcing a heavy framework or early infrastructure decisions.

## 3. Frontend Architecture Recommendation

Use a TV-first single-page dashboard application with a small number of layout regions and clearly separated component layers.

### Recommended frontend structure
- `app shell`
  - Full-screen layout
  - refresh/status banner
  - major panel placement
- `feature panels`
  - work order metrics panel
  - weather panel
  - outage panel
  - alerts/watch-items panel
  - district status bar
- `shared UI components`
  - metric card
  - panel container
  - status badge
  - timestamp display
  - error/empty state blocks
- `data hooks / client layer`
  - dashboard summary fetcher
  - typed API response handling
  - polling/refresh logic
- `config`
  - feature flags
  - refresh intervals
  - embed enable/disable behavior

### Frontend guidance
- Optimize for glanceability, not interaction.
- Keep routing minimal or absent unless there is a real second screen.
- Use container-level components for each major panel so Codex prompts can target isolated areas cleanly.
- Avoid pushing business logic into React components.
- Treat embeds as isolated panels with explicit fallback states.

## 4. Backend Architecture Recommendation

Use a lightweight API aggregation backend with clean internal layers. The backend should normalize external data into dashboard-specific responses rather than exposing raw FMX payloads to the frontend.

### Recommended backend layers
- `adapters`
  - talk to FMX and other external systems
  - handle auth, request formatting, pagination, and response normalization
- `services`
  - combine adapter results
  - compute dashboard metrics
  - apply business definitions such as “new today” or “overdue”
- `alert logic`
  - evaluate conditions for watch-items or status flags
  - remain simple and rule-based in MVP
- `API routes`
  - expose frontend-facing endpoints such as `/api/dashboard/summary`
- `infrastructure`
  - config loading
  - logging
  - health endpoints
  - scheduler if needed

### Backend guidance
- Prefer one aggregated summary endpoint for the dashboard rather than many fine-grained endpoints.
- Keep external-system logic out of route handlers.
- Build FMX as the first adapter and assume future adapters will follow the same shape.
- Do not add a job queue, event bus, or microservices in MVP.

## 5. Whether Postgres Should Be Included in MVP or Deferred

Postgres should be deferred for MVP unless one of these becomes mandatory:
- the FMX API is too slow or rate-limited and requires caching beyond in-memory tolerance
- the dashboard must retain historical snapshots
- alerts need acknowledgement/state tracking across refreshes
- multiple upstream systems require durable normalization or reconciliation

### Recommendation
Start without Postgres.

### Tradeoff
Deferring Postgres keeps the MVP simpler, faster to build, and easier to reason about. The downside is that the initial system will have limited history and less resilience for stateful alerting. That tradeoff is acceptable for a first release focused on current-state visibility.

## 6. Data Flow Overview From Source Systems to Dashboard

### FMX metrics flow
1. Frontend requests dashboard summary from backend.
2. Backend service calls FMX adapter.
3. FMX adapter authenticates and fetches relevant work order data.
4. Service layer converts FMX data into dashboard metrics and summary objects.
5. Alert/status logic evaluates simple conditions.
6. Backend returns a normalized dashboard payload.
7. Frontend renders cards/panels and shows last updated time.

### Embedded/external panel flow
- Weather panel likely loads district-provided embed directly in the frontend, if allowed.
- Evergy outage content may be:
  - directly embedded in frontend, or
  - represented by backend-sourced summary metadata if embedding is not practical.

### Future integrations flow
- New source systems should enter through new adapters.
- Services should merge these into a consistent dashboard domain model.
- The UI should consume stable backend contracts, not system-specific payloads.

## 7. Separation of Concerns

### Adapters
Responsible for external API communication only.
- authentication
- request/response handling
- pagination/retries
- mapping external schemas into internal raw models

### Services
Responsible for business-ready data shaping.
- aggregate data from adapters
- compute counts and derived values
- define “today,” “overdue,” and similar rules

### Alert Logic
Responsible for evaluating conditions that should surface visually.
- watch-items
- warning thresholds
- top-bar status inputs
- simple deterministic rules only for MVP

### API Routes
Responsible for request/response boundaries.
- call services
- return typed payloads
- handle HTTP status codes
- avoid embedded business logic

### UI Components
Responsible for presentation only.
- render metric cards and panels
- display loading/error/empty states
- avoid direct knowledge of FMX field structure

This separation is important because it lets future Codex work target one layer at a time without cross-cutting edits.

## 8. Security Considerations

- Keep FMX credentials server-side only; never expose them to the browser.
- Store secrets in environment variables or a secure secret store.
- Restrict backend CORS to the intended deployment origin.
- Sanitize and limit any HTML embed usage where possible.
- Review iframe/embed behavior carefully to avoid unsafe script assumptions.
- Avoid unnecessary admin interfaces in MVP.
- Add basic request logging and error logging, but do not log credentials or sensitive payload fields.
- If the dashboard is internal-only, keep network exposure narrow and avoid public internet access unless required.

## 9. Reliability Considerations

- Use backend-side timeouts for external API calls.
- Fail gracefully when FMX, weather, or outage content is unavailable.
- Return partial dashboard data when one source fails rather than blanking the whole screen.
- Include visible “last updated” timestamps.
- Use polling at a modest interval rather than real-time streaming in MVP.
- Prefer in-memory caching for short-lived response smoothing if needed.
- Add a lightweight health endpoint for operational checks.
- Keep the deployment model simple enough that restarting the app is straightforward.

## 10. Kiosk / Display Considerations

- Design specifically for 65-inch landscape viewing at distance.
- Assume no keyboard/mouse interaction during normal operation.
- Run Chrome in kiosk or full-screen mode with automatic relaunch on reboot if possible.
- Avoid hover-only interactions and small controls.
- Ensure the app can recover cleanly from browser refresh or network reconnect.
- Keep layout stable to avoid visual jitter during polling updates.
- Minimize modal dialogs, popups, and navigation complexity.
- Test actual brightness, contrast, and readability on the installed screen, not just a laptop.

## 11. Recommended Repository Structure

```text
district-ops-dashboard/
  apps/
    web/
      src/
        app/
        components/
        features/
          dashboard/
          weather/
          outage/
          alerts/
        hooks/
        lib/
        styles/
      public/
    api/
      src/
        routes/
        services/
        adapters/
          fmx/
          weather/
          outage/
        alerting/
        models/
        config/
        lib/
      tests/
  packages/
    shared/
      src/
        types/
        constants/
        utils/
  docs/
    architecture/
    planning/
  .env.example
  README.md
```

### Notes on this structure
- `apps/web` and `apps/api` create a clear boundary between UI and server.
- `packages/shared` is optional but useful for shared types and dashboard contracts.
- `docs` gives a stable place for scope, architecture, FMX field mapping, and alert-rule notes.
- If this feels too heavy at the start, the same shape can begin as a simpler two-folder repo and be expanded later.

## 12. Recommended Phased Implementation Strategy

### Phase 0: planning and contract definition
- finalize MVP scope
- define screen regions
- define exact FMX metrics and business rules
- document external dependencies and embed constraints
- define dashboard summary response contract

### Phase 1: shell application
- create frontend shell with static mock data
- create backend skeleton with health route and dashboard summary route
- establish shared types and config approach

### Phase 2: FMX integration
- implement FMX adapter
- implement metric computation service
- connect real data to work order panels
- validate accuracy with operations stakeholders

### Phase 3: supporting panels
- add weather embed panel
- add outage panel using the simplest technically reliable method
- add top-bar status and alerts/watch-items with a lightweight source

### Phase 4: hardening
- add refresh handling, timeout behavior, and partial-failure states
- validate kiosk behavior on the actual device
- refine readability, spacing, and operational support needs

### Phase 5: post-MVP decisions
- decide whether Postgres is now justified
- decide whether alert state/history is needed
- prioritize next adapters such as building automation or door systems

## Recommended Tradeoff Summary

The best MVP architecture is a small React frontend and a small Node/Express backend with clear module boundaries and no database by default. That approach is not the most extensible architecture possible, but it is the right one for this phase because it keeps complexity proportional to the problem, preserves room for later integrations, and supports clean incremental build prompts in Codex.
