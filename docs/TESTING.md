# Testing status

## Room report checkpoint — 2026-11-29

- OTP/reset form UX: browser verified `#verify-code-error`, `#reset-code-error`, `#reset-password-error` on invalid submissions, then completed real Mailpit OTP and reset journeys. Frontend format/typecheck/lint/build: **PASS**. Rate-limit, expired-code and resend behavior have backend tests but were **NOT** exercised in this browser run.

- Authentication UI + Mailpit: **PASS** for registration, OTP delivery/verification, login/logout, reset request/OTP/completion and new-password login in real Edge. This was local SMTP testing only; external email delivery and Google OAuth remain **NOT TESTED/BLOCKED**.
- Final public regression after audit/auth journey: `npm run test:e2e` **PASS**, 30 responsive page checks plus room filter/map/compare/detail and inline auth validation. Backend health `UP`, frontend HTTP 200; both remain running locally.

- Admin audit: backend 25/25 including PostgreSQL journal write/query; browser report dismissal persisted `ROOM_REPORT_DISMISSED` and displayed it in Admin journal; Landlord audit GET returned 403. Frontend format/typecheck/lint/build passed. Audit write coverage is limited to listed Admin decisions; authentication and Landlord edits are not audited yet.

- Landlord navigation: browser opened properties, create room, owned rooms and viewing sections and checked layout at five widths: **PASS**. Creation transitions after a successful POST are implemented but have **NOT** yet been exercised in a browser in this checkpoint.

- Admin tab UI: `npm run format`, `typecheck`, `lint`, `build`, final `format:check`: **PASS**. Browser selected all six Admin sections and checked visibility/overflow; Guest report → Admin dismissal journey rerun: **PASS**. The browser script initially clicked before the Admin page rendered, then was fixed to wait for the navigation element.

- Follow-up browser journey: Guest report POST **201** and success state, Admin login and report dismissal POST **200**, pending queue/API updated, no page errors. Admin summary API **200**, rendered count matches API, authenticated dashboard responsive checks at five widths **PASS**. Hiding a room via browser remains **NOT TESTED**; its backend PostgreSQL transition is covered.

- Backend: `spotless:apply verify -q` with `TEST_DATABASE_URL=jdbc:postgresql://localhost:5432/holastay_test`: **PASS, 25 tests, 0 failures/errors/skips**. PostgreSQL integration covers public-only report submission, duplicate denial, invalid decision, Admin hide, public invisibility, verification reset and repeated-decision denial.
- Frontend: `npm run format`, `typecheck`, `lint`, `build`: **PASS**. `npm run test:e2e`: **PASS**, 30 responsive route checks plus public search/map/compare/detail/auth validation and report form visibility.
- Live local dev: Flyway V9 migrated `holastay_dev`, health `UP`, frontend HTTP 200. Browser report submission and Admin dismissal: **PASS**. Browser hide transition: **NOT TESTED**. Google live OAuth and production deployment: **BLOCKED/NOT TESTED**.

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

## 2026-11-29 PostgreSQL local checkpoint

PostgreSQL 17.12 service and port 5432 passed. `holastay_dev` and `holastay_test` were created with a separate non-superuser role. Spring Boot started against `holastay_dev`; Flyway V1 and Hibernate validation passed. Development seed inserted 5 users including the explicitly bootstrapped Admin, 4 properties and 24 rooms; a second startup kept those counts unchanged. Public listing returned 16 approved visible rooms. Live HTTP checks passed for keyword, area, price and availability filters, Admin and Landlord login, current user, Admin pending list and Landlord denial on Admin API (403). The first live search returned 500 due nullable JPQL parameters binding as `bytea`; query casts were fixed and the checks rerun successfully. Cost quote returned backend-calculated monthly/move-in totals; negative consumption returned 400.

`backend/mvnw.cmd spotless:apply verify -q` with `TEST_DATABASE_URL=jdbc:postgresql://localhost:5432/holastay_test` and test profile: **PASS, 15 tests, 0 failures, 0 skipped**, including one real PostgreSQL/Flyway integration test for visibility, ownership, search and pricing. `frontend/npm run format`, `typecheck`, `lint`, `build`: **PASS**. `scripts/start-local.ps1` started both servers; health was UP and frontend returned HTTP 200. `scripts/stop-local.ps1` stopped both ports. Browser journey with image upload, verification, reviews, viewing appointments and moving orders remains **NOT IMPLEMENTED/NOT TESTED**. Combined deployment remains **BLOCKED** by the existing guard.

Verification follow-up: Flyway V2 applied on both local databases. The PostgreSQL integration test now also checks cross-owner request denial, pending state, rejection of an approval without inspection details, and successful review state transition; 15/15 tests still pass. Live HTTP Landlord request reached Admin pending queue; approval without inspection returned 400; rejection returned 204 and public room state changed to `REJECTED`. Private review notes were absent from the public DTO. Frontend format, typecheck, lint and build passed again. A real physical inspection was not performed; no development room was falsely marked verified.

Viewing follow-up: Flyway V3 applied on both local databases. PostgreSQL integration test checks future appointment creation, owner-only list/decision and rejection of past dates; 15/15 tests passed. Live HTTP Guest request returned `PENDING`, another Landlord saw 0 requests and received 404 when trying to confirm, owner received the request and confirmed it. Missing CSRF returned 403; past date returned 400. Frontend format/typecheck/lint/build passed. No email delivery or browser appointment journey was tested.

Media follow-up: Flyway V4 applied on both local databases. PostgreSQL integration test checks draft image upload, invalid bytes, owner-only preview, public 404 before approval, and public image access after approval; **16/16 tests passed**. Live HTTP upload returned image ID; draft public GET returned 404 and owner GET returned 200 `image/png`; after submission and Admin approval, public detail contained the image ID and public GET returned 200. The 1×1 smoke image and altered room state were removed from development data afterward. Four generated demo room images in `database/dev-assets/` seeded 24 media rows; restart kept the count at 24. Edge desktop screenshot showed image cards and exposed a pagination metadata bug (`undefined` count), fixed by reading `page.totalElements`; a second screenshot displayed 16 matching rooms. Puppeteer mobile viewport at 390 px reported `scrollWidth=390` and no overflowing elements on discovery and detail; the detail image loaded and booking form rendered for an available room. Full visual review, large file rejection and multi-image gallery interaction remain untested.

Review follow-up: Flyway V5 applied on both local databases. PostgreSQL integration test covers wrong email rejection, pending review visibility, Admin approval and rating summary; 16/16 tests passed. Development seed created four clearly labeled synthetic reviews backed by synthetic completed viewings; live public API showed four approved reviews across 16 visible rooms. Email and moderation fields were not returned publicly. Frontend format/typecheck/lint/build passed. A full browser Guest submission and Admin moderation journey has not yet been run.

Moving follow-up: Flyway V6 applied on separate dev and test databases. PostgreSQL integration test covered package price snapshot, wrong-email lookup and valid/invalid status transitions; backend Maven verify passed 17/17 tests. Frontend format/typecheck/lint/build passed. Live HTTP Guest order creation and status lookup returned 201/REQUESTED and REQUESTED; wrong email returned 404, anonymous Admin access 401, Admin login/order list succeeded, valid transition returned CONFIRMED and invalid transition 409. Smoke order was removed. Direct `/moving` SPA route returned 200. Browser moving journey and load/spam tests remain unrun.

Edge headless mobile check at 390 px rendered `/moving` with one package, two forms, no alert and no horizontal overflow. Browser submission, Admin UI interaction and spam/load tests remain unrun.

Account security follow-up: PostgreSQL integration test verified suspension hides room list/detail, quote and image, and reactivation restores them. Maven Spotless/verify passed 17/17 tests. Live HTTP used a disposable Landlord: owned endpoint 200 before lock, 401 after Admin lock, 401 from the old session after password change, and 200 after login with the new password. Test account was deleted. Google OAuth, OTP, email delivery, password reset, browser account UI and abuse/load checks remain unrun or unimplemented.

## Current browser smoke (2026-11-29)

With PostgreSQL, backend and frontend running and the development seed enabled, run `cd frontend; npm run test:e2e`. The test uses Edge by default; set `EDGE_PATH` and `E2E_BASE_URL` for another executable or URL. It checks six public routes at 375, 390, 768, 1280 and 1440 px, then interacts with room price filtering, map, comparison, a real room detail and login field errors. Latest result: **PASS, 30/30 responsive cases and the listed interactions**. It does not mutate database records.

An additional local Edge check logged in as Admin using ignored local credentials, opened/canceled listing approval and account-lock dialogs, and observed login success Toast. No approval or lock was submitted. Backend `spotless:apply verify -q` previously passed 23/23 tests against `holastay_test`; no backend code was changed in this UI phase. Full user journeys, negative security cases and persistence after restart remain separate acceptance work.

Admin account search follow-up: Maven Spotless/verify passed **24/24**, including a new PostgreSQL test for role/status search, literal wildcard handling and invalid status. Live browser Admin search filtered to one active matching Landlord; direct invalid status returned HTTP 400. Dashboard responsive check passed at five widths for both Admin and Landlord; the Admin fee preview opened and displayed all declared fee types. These are read-only/cancel-only checks, not approval or account-state transition E2E.
## Cross-role browser regression

Run frontend/e2e/roles.mjs from the repository root using Node and Edge. This test writes listings, verification records and orders. Use an isolated test database schema with dev seed and a separate upload folder. Serve the test API on loopback port 18080 and proxy /api through Vite at 127.0.0.1 port 15173. Set QA_ADMIN_EMAIL, QA_ADMIN_PASSWORD, QA_LANDLORD_EMAIL and QA_LANDLORD_PASSWORD in the test process. Never point this test at a shared or production database. Use a fresh QA schema between suites.

The test checks guest visibility before and after moderation, appointment confirmation by reference, a simulated inspection and moving order lookup. Separate manual scenarios cover rejection, reports, reviews and session revocation.

### Dashboard presentation regression

Run `node frontend/e2e/workspaces.mjs` against the local UI at 127.0.0.1:5173 with QA_ADMIN_EMAIL, QA_ADMIN_PASSWORD, QA_LANDLORD_EMAIL and QA_LANDLORD_PASSWORD supplied through the process environment. Use a landlord with at least one listing. The script signs in with separate browser contexts, exercises the empty result and filter reset, switches between all dashboard sections at five viewport widths and checks for horizontal overflow. It does not publish, delete or modify any listing.

The finder browser test expects at least two available, verified map records with photos. It checks that the featured link changes with the photo and returns to the original room.

### Room details and editor permissions

Run `node frontend/e2e/details.mjs` with the same four local QA variables as workspaces.mjs. Fixtures include one public room from the signed-in landlord, one public room from a different landlord, and one map listing with at least two photos. The script checks both layouts at five widths, inventory access and deep links to the correct editor for each role. It does not submit changes.

The PostgreSQL tests perform transactional updates on holastay_test. Landlord edits hide the listing until resubmission and approval. Admin edits keep publication status and invalidate prior verification. A pending verification must be reviewed first. Imported map records have no owner relationship and remain admin-managed.
