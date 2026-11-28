# Testing status

Run `cd frontend && npm ci && npm run build` and `cd backend && .\mvnw.cmd test` on Windows. Run `./mvnw test` on Unix. `scripts/build.ps1` or `scripts/build.sh` builds the combined JAR.

As of 2026-11-29, four backend unit tests pass: public approved query selection, hidden room rejection, ownership enforcement on room creation and invalid listing transition. Frontend build and backend package pass. The first combined build passed mechanically, then a safety gate was added: combined build and Docker image now intentionally fail until the legacy frontend dataset and client-side admin are removed. PostgreSQL migration, HTTP integration, CSRF/session, upload, E2E and Docker checks have not been run. Docker and PostgreSQL are unavailable in the current local environment. A passing Maven package does not verify database startup.

MinhHT checkpoint: eight backend tests now pass, including four MVC security tests for guest access, role boundaries and CSRF. `spotless:check` passes. Frontend `npm run build` and `npm run lint` pass, with existing lint warnings. These MVC slice tests do not exercise a live PostgreSQL database, full login session lifecycle, or a deployed JAR. A fresh checkout currently lacks the ignored `frontend/src/data/initialRooms.ts` demo file, so frontend build reproducibility is still blocked until the frontend is migrated to the API.

## 2026-11-29 local integration checkpoint

| Check | Result | Scope |
| --- | --- | --- |
| `frontend/npm run format:check` | PASS | Tracked active frontend source |
| `frontend/npm run typecheck` | PASS | TypeScript |
| `frontend/npm run lint` | PASS | Oxlint, no warnings |
| `frontend/npm run build` | PASS | Vite bundle, no missing local dataset |
| `backend/mvnw.cmd verify` | PASS | Compile, unit and MVC security slice tests, Spotless |
| Edge desktop/mobile home smoke | PASS | Render, navigation targets, 390 px overflow check |
| PostgreSQL/Flyway integration | BLOCKED | No local PostgreSQL service/client |
| Auth, CRUD and moderation browser E2E | NOT TESTED | Backend cannot start without PostgreSQL |
| Media, review, booking and moving workflows | NOT IMPLEMENTED | No server-backed workflow yet |
| Combined deployment | BLOCKED | `scripts/DEPLOYMENT_BLOCKED` safety gate |

The Edge smoke confirms only static UI rendering. It does not prove API or database behavior. Manual browser acceptance is pending a PostgreSQL installation and development seed.

Fresh-clone check: commit `f7bf8c5` cloned locally, then `npm ci`, frontend build/lint and backend Maven verify passed. This proves source checkout reproducibility for builds; it does not prove startup or business E2E without PostgreSQL.

After frontend module split, `format:check`, `typecheck`, `lint` and `build` passed. Edge headless smoke rendered home/discovery at 390 px; the discovery page displayed its API error state because the backend was not running. This is a UI failure-state check, not a database-backed business test.
