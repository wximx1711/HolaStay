# Testing status

Run `cd frontend && npm ci && npm run build` and `cd backend && .\mvnw.cmd test` on Windows. Run `./mvnw test` on Unix. `scripts/build.ps1` or `scripts/build.sh` builds the combined JAR.

As of 2026-11-29, four backend unit tests pass: public approved query selection, hidden room rejection, ownership enforcement on room creation and invalid listing transition. Frontend build and backend package pass. The first combined build passed mechanically, then a safety gate was added: combined build and Docker image now intentionally fail until the legacy frontend dataset and client-side admin are removed. PostgreSQL migration, HTTP integration, CSRF/session, upload, E2E and Docker checks have not been run. Docker and PostgreSQL are unavailable in the current local environment. A passing Maven package does not verify database startup.

MinhHT checkpoint: eight backend tests now pass, including four MVC security tests for guest access, role boundaries and CSRF. `spotless:check` passes. Frontend `npm run build` and `npm run lint` pass, with existing lint warnings. These MVC slice tests do not exercise a live PostgreSQL database, full login session lifecycle, or a deployed JAR. A fresh checkout currently lacks the ignored `frontend/src/data/initialRooms.ts` demo file, so frontend build reproducibility is still blocked until the frontend is migrated to the API.
