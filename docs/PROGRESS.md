# Progress

## 2026-11-29

- Re-read the user specification and 76-page pitch deck.
- Baseline: frontend build passed; lint completed with warnings; production npm audit found zero vulnerabilities.
- Confirmed Node 22, Java 25, Maven 3.9; Docker and psql unavailable.
- Added Git and Docker exclusions for internal research, investor documents, environment files, database dumps and uploads.
- Local Git repository initialized. Baseline checkpoint: `1f42006` (`chore: checkpoint baseline demo and audit`). No remote configured; internal DOCX/PDF, extracted text, scratch files, build output and environment secrets are excluded from Git.
- Phase 0 complete as an audit/checkpoint. Phases 1–9 have not been implemented. The current website remains a browser-only demo and must not be deployed as a production system.
- Next: implement the backend/database and replace browser-only flows. Start with Spring Boot application, Flyway schema, authentication, ownership enforcement and a public room DTO. Docker/PostgreSQL verification needs an environment with Docker or PostgreSQL available.

## Continuation — free-tier-first refactor

- Source split into `frontend/` and `backend/`. The existing frontend UI remains a demo and is still unsafe for public deployment.
- Added Spring Boot 4.2 modular monolith baseline, Maven Wrapper, configuration, Vite development proxy and combined build scripts. Combined frontend/JAR build passed on Windows. Docker image was not built.
- Flyway V1 creates users, properties, rooms, media metadata, verification records and audit logs. PostgreSQL migration has not run locally.
- Implemented the first API slice: landlord registration/login/session/CSRF endpoint, one-time Admin bootstrap via environment, owned property and room creation, room submission, Admin approval, public approved-room DTO and pagination. This is incomplete; no frontend integration yet.
- `backend\\mvnw.cmd test` passed four unit tests. No database integration, HTTP security, E2E, Docker or memory tests have passed.
- Added draft Render and Compose configurations. Deployment is explicitly blocked in combined build scripts and Dockerfile while `frontend/src/data/initialRooms.ts` exists; old demo frontend remains unsafe and business features are incomplete. An earlier local JAR build included that demo; it is ignored by Git and must not be deployed.
- Next: finish auth/security tests and HTTP error handling, extend schema/business modules, replace demo frontend, then verify PostgreSQL and deployment. Do not claim phases 1–9 complete.
- Final check this turn: `backend\\mvnw.cmd test` passed 4/4 tests; `frontend/npm run build` passed with a large-chunk warning; `scripts/build.ps1` failed by design at the deployment safety gate. Backend package passed before the gate was added. Docker and database checks remain unrun.
- Phase status: Phase 1 partial (source split, wrapper/config/build scripts); Phase 2 partial (initial schema, unverified on PostgreSQL); Phase 3 partial (session authentication and role rules, missing HTTP tests/rate limit); Phase 4 partial (property/room creation, submission and approval); Phases 5–9 not implemented.

## MinhHT checkpoint — 2026-11-29

- Continued on `MinhHT` tracking `origin/MinhHT`; no changes to `main`.
- Added explicit 401/403 HTTP responses, validation/conflict error responses, stable page DTO serialization, and four MVC security tests covering public access, role restrictions, and CSRF. Backend test suite now passes 8/8 tests.
- Added Spotless Java formatting and ran `spotless:apply` and `spotless:check`. Frontend build and lint pass; lint still emits legacy warnings, and the bundle remains large.
- Removed full Zalo numbers and contributor names from the local ignored demo dataset, and removed contributor names from the tracked footer. The ignored dataset is absent from a fresh clone, so frontend build reproducibility remains blocked until Phase 6 replaces it with API data.
- Historical pushed Git commits may still contain previously published contact data. Rewriting history would require force-push and is prohibited. Treat those contacts as exposed and rotate/remove them at source where applicable.
- Phase 3 remains partial: no rate limiting, database-backed auth integration, or PostgreSQL verification. Phases 5–9 remain incomplete. Combined deploy build remains intentionally blocked while legacy browser data exists.

## Local API integration checkpoint — 2026-11-29

- Replaced the browser-only demo UI with an API-driven React interface for public search/details, landlord registration/login/property and room creation, room submission, and Admin pending-list approval/rejection. Removed the tracked localStorage repository, client role switcher, mock reviews, fake moving flow and legacy UI files. The ignored legacy dataset was moved locally to `scratch/` and is no longer imported or required for a fresh clone.
- Public search now supports keyword, area, maximum rent, availability and allowlisted sort orders. Public detail exposes declared rent, deposit and fee rates; the UI calculates a clearly labeled estimate from user-entered consumption. Approval requires a description and all declared fees. Verification remains a separate status and cannot be self-asserted.
- Added Prettier scripts, cleaned lint warnings, corrected public metadata/favicon, and added a Windows environment loader. Combined deployment remains blocked by `scripts/DEPLOYMENT_BLOCKED` because core workflows and local DB acceptance remain incomplete.
- Available checks: frontend format check, typecheck, lint and build passed. Backend `spotless:apply` and `verify` passed (test count to be recorded after final run). Edge headless desktop/mobile home smoke passed; mobile width 390 px showed no horizontal overflow. Database-backed flows, migrations, seed, auth session E2E, media, reviews, bookings, moving orders and deployment are not tested.
- PostgreSQL/psql/Docker are absent and localhost:5432 is closed. README now documents a direct Windows PostgreSQL setup without Docker. No PostgreSQL software was installed.
- Market review: inspected public home pages of PhongTro123, Nhà Tốt, Batdongsan.com.vn and Trọ Hòa Lạc. Used a simple search/filter/price hierarchy appropriate to HolaStay; no content or personal data copied.
- Final verification for this checkpoint: `frontend/npm run format:check`, `typecheck`, `lint`, `build`, and production `npm audit` all passed; audit found 0 vulnerabilities. `backend/mvnw.cmd verify` passed 14/14 tests and Spotless. The combined deployment gate remains active.
- Fresh-clone verification: cloned commit `f7bf8c5` into ignored `scratch/clone-f7bf8c5`; `npm ci`, frontend build/lint and backend `mvnw.cmd verify` all passed without the old local dataset. Runtime PostgreSQL integration remains blocked.
- Follow-up structure cleanup: split the active React implementation into `pages/`, `components/`, `services/` and `utils/`; format/typecheck/lint/build passed without warnings. Edge smoke after the split rendered home and discovery at 390 px with no horizontal overflow; discovery showed an explicit error because PostgreSQL/backend were unavailable, as expected.
