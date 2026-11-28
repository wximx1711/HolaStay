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
