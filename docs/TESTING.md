# Testing status

Run `cd frontend && npm ci && npm run build` and `cd backend && .\mvnw.cmd test` on Windows. Run `./mvnw test` on Unix. `scripts/build.ps1` or `scripts/build.sh` builds the combined JAR.

As of 2026-11-29, four backend unit tests pass: public approved query selection, hidden room rejection, ownership enforcement on room creation and invalid listing transition. Frontend build and backend package pass. The first combined build passed mechanically, then a safety gate was added: combined build and Docker image now intentionally fail until the legacy frontend dataset and client-side admin are removed. PostgreSQL migration, HTTP integration, CSRF/session, upload, E2E and Docker checks have not been run. Docker and PostgreSQL are unavailable in the current local environment. A passing Maven package does not verify database startup.
