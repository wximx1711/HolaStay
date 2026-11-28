# Implementation plan

Architecture: free-tier-first modular monolith; React/Vite frontend, Spring Boot backend, PostgreSQL with Flyway. One deployable Spring Boot process serves the React static build and `/api/v1`. Development keeps frontend and backend independent via a Vite proxy. Same-origin session cookies with CSRF protection. Guest is anonymous, landlord and admin have server-enforced roles; every landlord operation checks ownership. Separate listing approval, vacancy and verification states.

Deployment targets: Render Free Web Service + external PostgreSQL and object storage for trials; one low-cost VPS with PostgreSQL and Caddy for live users. No paid resources or cloud accounts are created automatically. Keep provider-specific code behind storage/config adapters. Free hosting is a trial target, not an availability guarantee.

1. Safety: ignore internal material, create local Git checkpoint, capture baseline. Acceptance: existing build passes and private files are excluded.
2. Infrastructure: separate frontend/backend, configure environment and local Compose. Acceptance: independent builds and a combined JAR serving SPA routes without swallowing `/api` 404 responses.
3. Data: versioned schema and anonymized development seed. Acceptance: migrations run on PostgreSQL.
4. Security: login/logout, admin bootstrap, CSRF, RBAC and ownership. Acceptance: bypass tests pass.
5. Core: properties, rooms, fees, media, moderation and public search. Acceptance: unpublished rooms are inaccessible publicly.
6. UI: API client, public views and distinct landlord/admin dashboards. Acceptance: no browser-storage room CRUD or role switcher.
7. Workflows: verification evidence, moderated reviews, viewing requests, moving quotes/orders and reports. Acceptance: each success maps to a committed server record.
8. Delivery: lint, formatting, integration and E2E checks, combined image, Render/VPS configs, backup instructions and CI. Acceptance: fresh setup and deploy smoke test within measured resource limits.

Never label the application production ready until database, security and deployment checks actually pass.
