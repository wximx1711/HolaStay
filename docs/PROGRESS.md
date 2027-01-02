# Progress

## Cross-role local acceptance

- Isolated PostgreSQL holastay_test schema qa_roles, separate media directory, local API 18080 and Vite 15173. Edge used independent browser contexts. The repeatable frontend/e2e/roles.mjs passed creation, upload, submission, pre-approval 404, approval, guest appointment, owner confirmation, guest lookup, synthetic verification, moving order and confirmed lookup.
- Additional browser checks passed visit report, review hidden until moderation, report and hide with public 404, edit, rejection reason, resubmission, updated public area and verification reset, suspension and reactivation with old session denied. Advanced one QA appointment to the past in the test schema. No physical inspection was conducted.
- Fixed stale dashboard queues and counts, toast click interception, repeated account searches, pending-account actions, and invalid inspection time feedback. Added guest lookup by reference and email with CSRF and throttling. Added a restriction against confirming unpublished rooms.
- Maven verify with PostgreSQL passed 26 tests, zero failures/errors/skips. Frontend format check, lint, TypeScript/Vite build and 30 public responsive cases passed. Updated frontend dependencies, npm audit reported zero. Dev backend restarted healthy.
- Keep deployment blocked. No combined release artifact acceptance, real SMTP, Google Login, Google Maps live run or production deployment. Imported references are separate from managed rooms. No real reservations or review eligibility should be inferred for those references.

Local account update: configured the development landlord domain through the ignored environment and renamed the five existing logins in place. Backend restarted healthy. Edge login passed for the Admin and all four Landlords. No mailbox verification was performed.

## Local authentication

V12 separates verified Gmail recovery from ordinary usernames and other emails. PostgreSQL Maven verify passed 26/26. Frontend build, lint and format passed. Edge passed Mailpit registration, OTP, login, logout, reset and new login, ordinary signup and password change, and five default logins with distinct BCrypt hashes. Two disposable users removed. Gmail delivery remains untested. Source URLs remain internal and were removed from the public map response.

## Local reference gallery

- V11 adds external_photos and editable reference metadata. Local PostgreSQL contains 199 reference listings and 1,182 image records from the public Accommodation image arrays. Files were decoded before import. One image came from a third-party stock URL in the source. Photos and import scratch files remain local. Fresh installs get the schema only.
- API returned 199 listings with photos and 1,182 IDs. Edge at 390 px opened a popup, decoded and switched photos. Admin loaded 199 entries, created and edited a temporary reference with a custom category, then the test record was removed. Manual file upload and cross-tab refresh have not been browser tested. No independent verification of prices, photos, availability or locations.
- Backend Maven verify with holastay_test and Spotless formatting passed. Frontend build, lint and format check passed. Google Maps live mode remains untested.

## Hòa Lạc map and external references

- Flyway V10. Imported 199 public Accommodation records from the Trọ Hòa Lạc sitemap into holastay_dev.external_listings only. Snapshot with 144 coordinate pairs, no automatic refresh. Source prices and coordinates remain unverified. No descriptions, photos, contact information or ownership imported into listings.
- Edge 390px checked 144 reference markers, source popup and filtering 14 OSM points to three restaurants. Frontend build, lint, format and backend Maven verify with holastay_test passed. Final nearby links on external popups were build checked only.
- Search rectangle 20.975–21.06 N and 105.47–105.565 E is approximate. Google Maps JS mode is untested and inactive. For a billing-enabled project use a browser-only referrer-restricted Maps JS key in frontend/.env.local as VITE_GOOGLE_MAPS_BROWSER_KEY and set VITE_GOOGLE_MAP_ID, then restart Vite. Browser keys are public. Never supply Gemini or server credentials. With no key the app uses OSM and Google Maps links.

## Map and brand refresh

- Shared cream, wood and amber palette. Home shows up to 30 available rooms. Search map uses the current page. Grouped pins expand to photo and price at zoom 13. Four Mapcarta landmarks are maintained in places.json. Seed locations remain approximate.
- Edge passed 30 responsive checks and public interactions. At 390 px verified four grouped pins, loaded tiles, nearby distances, zoom previews and navigation to room detail. Final frontend build, lint and format check passed. Private pages were not visually audited in this pass.

## Public UX refresh

- Added available listings and budget search on the homepage, clearer navigation, search reset and detail shortcuts. Reapplying unchanged filters no longer leaves results loading.
- Edge passed 30 responsive checks and public discovery interactions. A separate homepage search passed with a 3 million VND ceiling. Area diversity was adjusted afterward. Final TypeScript/Vite build, lint and Prettier check passed. Private dashboard workflows were not retested.

## 2027-01-01 — Local restart and status review

- Reviewed the repository at `884dbde` on `MinhHT`; working tree was clean. PostgreSQL was running, while frontend/backend and Mailpit were stopped. Cleared stale launcher state using the existing stop script, then started the existing local application and Mailpit. No application code or development data was changed.
- Current checks PASS: backend health `UP`, PostgreSQL 17.12 connected, all nine Flyway migrations validated with schema at V9, public API returned 16 rooms, frontend and Mailpit returned HTTP 200.
- `frontend/npm run test:e2e` PASS: 30 responsive page checks at five widths plus room filtering, map, comparison, detail/report-form display and inline login validation. Full Maven/build regression and live external AI calls were not rerun during this startup check.
- Implemented source now includes OTP/reset email flows, map/comparison, listing edits, reports, Admin statistics/audit and the AI adapter/widget. Older entries below describe historical gaps and should not be read as the current implementation inventory.
- Still pending full local acceptance: Google OIDC, broader amenity management and field-validation coverage, and complete business/security E2E. Local startup success does not establish completion of the full Master Prompt. Deployment guard remains active.
- Running URLs: frontend `http://localhost:5173`, backend health `http://localhost:8080/actuator/health`, local test inbox `http://127.0.0.1:8025`. Test account credentials remain only in ignored `.env`.

## 2026-11-29 — Violation reports continuation

- Authentication UX follow-up: verification and password-reset forms now show invalid email, six-digit code, password length and confirmation mismatch directly beneath their fields with `aria-invalid`/`aria-describedby`; backend 400 code errors are shown at the code field. Successful verification/reset produce Toast only after backend success. Frontend format/typecheck/lint/build passed. Edge/Mailpit full account journey passed twice after the change; browser also submitted incomplete OTP/reset forms and saw inline errors before correction. Two disposable QA accounts were removed afterward. Resend cooldown/attempt-limit browser scenarios are still pending.

- Authentication browser follow-up: Edge completed the full local UI path with Mailpit SMTP: registration (202), received OTP in local inbox, verification (204), landlord login (200), logout (204), password reset request (202), received reset OTP, reset completion (204), and login with the new password (200). No OTP was printed in logs or returned by the application API. The disposable QA account was removed from development PostgreSQL afterward. Google OAuth remains unimplemented/unverified without Google Client credentials.

- Admin audit follow-up: existing V1 `audit_logs` table now records successful Admin decisions on listings, verification, reviews, room reports, landlord suspension/reactivation, moving packages and moving order status. Writes join the business transaction; only action metadata is stored, never OTP/password/private notes. Added paginated Admin-only API and dashboard journal. PostgreSQL integration test verified a report-hide audit entry and actor; backend `spotless:apply verify -q` passed 25/25. Frontend format/typecheck/lint/build passed. Browser reran Guest report → Admin dismissal, verified the audit entry in API and UI, and confirmed Landlord receives HTTP 403 on audit API. Audit coverage of other system mutations remains incomplete.

- Landlord UI/UX follow-up: management is split into four focused sections (properties, create room, owned rooms, viewings). A new landlord without properties starts at the property form; successful creation advances to the next relevant section. Browser opened each section and checked authenticated responsive layouts at 375/390/768/1280/1440 px without overflow. Frontend format/typecheck/lint/build passed. This change does not alter existing backend workflows.

- UI/UX follow-up: Admin Dashboard now shows one workflow at a time through seven navigation sections, including audit. The previous single mobile page was over 6,000 px tall; the default pending-listing view is shorter and other queues load when selected. Browser exercised each section and checked no horizontal overflow, while authenticated dashboard tests still passed at five widths. Full report submission/dismissal browser journey was rerun after the change and passed. QA-only pending report from an initial timing failure was closed.

- Follow-up: browser completed Guest report submission (HTTP 201), Admin login and dismissal (HTTP 200), and verified removal from the pending Admin API; no browser JS errors. One QA-only pending report from the initial script failure was closed in development data.
- Added Admin dashboard summary API backed by PostgreSQL counts and summary cards linked to each workflow. Backend verify passed 25/25 tests including execution of the aggregate SQL on `holastay_test`; frontend format/typecheck/lint/build passed. Browser compared a displayed count with Admin API and checked authenticated Admin/Landlord dashboards at 375/390/768/1280/1440 px without overflow. Local backend was restarted and health UP.

- Added Flyway V9 `room_reports` with private reporter email, reason, status, Admin notes and handling metadata. Guest report API accepts only approved, visible rooms; duplicate reports by the same email and room within seven days return 409. Guest writes use CSRF and the existing public-write rate limit. Admin can dismiss a report or hide an approved room with a reason; hiding resets public visibility and verification status, and the landlord must edit/resubmit for moderation.
- Added report form to room details and a report queue to the Admin dashboard with a confirmation dialog before hiding. Reporter email is returned only by the Admin API. No public DTO includes reports or reporter email.
- `backend/mvnw.cmd spotless:apply verify -q` passed **25/25** tests with `TEST_DATABASE_URL` pointing to `holastay_test`, including a new PostgreSQL report flow test. Flyway V9 applied successfully to local `holastay_dev` on restart; backend health UP and frontend HTTP 200. Frontend format/typecheck/lint/build passed. Browser smoke passed 30 responsive checks and opened the report form on a real room detail page. Guest submission and Admin dismissal were subsequently tested in a browser; Admin hide remains covered only by PostgreSQL integration.
- Remaining Master Prompt items include Google OIDC without client credentials, comprehensive browser E2E, audit coverage beyond key Admin decisions, deeper validation and notification coverage, amenity editing, and production readiness checks. Deployment guard remains active. No deployment or paid API call was made in this module.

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

## PostgreSQL local checkpoint — 2026-11-29

- PostgreSQL 17.12 is now running locally. Created `holastay_dev` and `holastay_test`, both owned by the non-superuser `holastay_app`; credentials are only in ignored `.env`. Temporary administrator password file was removed. Flyway V1 and Hibernate validation passed on real PostgreSQL.
- Added opt-in `dev` profile seed: four synthetic landlords, four properties, 24 rooms across four areas, including approved, pending and rejected states. Admin account was bootstrapped only through local environment variables. Counts after restart remained 5 users, 4 properties and 24 rooms; 16 approved visible rooms reached public API.
- Live PostgreSQL revealed a public search 500 (`lower(bytea)` on null parameters). Fixed JPQL casts; keyword, area, rent, availability and sort now return successful responses. Live Admin and Landlord sessions worked; Landlord Admin API request returned 403.
- Moved the room cost estimate to a public backend quote endpoint with bounded consumption and overflow checks. Frontend now reads the server quote. Quote and invalid input checked through live HTTP.
- Added a separate PostgreSQL integration test on `holastay_test` for Flyway, public visibility, ownership, search and pricing. `backend/mvnw.cmd spotless:apply verify -q` passed 15 tests, 0 failures, 0 skipped. Frontend `format`, `typecheck`, `lint`, `build` passed. Local start/stop scripts were exercised: backend health UP, frontend HTTP 200, both ports closed after stop.
- Remaining: media upload/gallery, verification workflow, reviews, viewing appointments, moving orders, broader browser E2E and UX acceptance. Combined deployment safety guard remains active. No production deployment attempted.

### Verification follow-up

- Added Flyway V2 for inspection time, reviewed-state consistency and one pending request per room. Landlord may request verification only for own approved room. Admin sees a pending queue and must provide inspection time and detailed internal notes to mark a room verified. Admin cannot verify an owned listing; review notes stay private. No demo room is seeded as verified.
- Real PostgreSQL integration test covers request ownership and review transitions; suite remains 15/15. Live HTTP request, invalid approval (400), Admin rejection (204) and public `REJECTED` status passed. Frontend format/typecheck/lint/build passed. Physical inspection and browser UI E2E have not been performed.
- Remaining major workflows: room media, reviews, viewing appointments, moving orders, admin management breadth, and full responsive/browser acceptance. Deployment guard remains active.

### Viewing appointments follow-up

- Added Flyway V3 and real Guest viewing request → Landlord inbox → confirm/decline workflow. Guest email remains private to the owning Landlord; no public listing response includes it. Future time, available published room, one pending slot and owner checks are enforced server-side.
- Real PostgreSQL integration suite passed 15/15 after adding appointment assertions. Live HTTP checks passed: Guest creation, owner inbox/confirmation, other Landlord list empty and decision 404, missing CSRF 403, past time 400. Frontend format/typecheck/lint/build passed. The appointment remains stored in development PostgreSQL.
- Remaining: image upload/gallery, reviews, moving service/order, admin management breadth, browser E2E, and UX acceptance. No production deployment.

### Media and visual follow-up

- Added Flyway V4, local image storage and guarded JPEG/PNG/WebP upload for own draft/rejected rooms (5 MB, max 8 images). Owner/Admin preview routes are private. Public image reads require approved visible rooms. Room DTOs now contain image IDs; discovery cards, detail gallery, Landlord uploads and Admin preview use API-backed images.
- Generated four synthetic room photographs for `database/dev-assets/`; dev-only seed copies them to ignored local storage and registers one image for each of 24 seed rooms. No original internal project file or real listing photograph was used. Restart confirmed 24 media rows without duplicates and 16 public rooms with images.
- Real PostgreSQL integration test and live HTTP upload/visibility check passed; smoke upload was removed from development data. Added one-image requirement before submission/approval and negative tests for missing/invalid image. Edge desktop screenshot revealed frontend read pagination metadata at the wrong level; fixed and visually rechecked (16 rooms). Puppeteer mobile 390 px had no horizontal overflow on discovery or detail; image loaded and booking form rendered. Frontend format/typecheck/lint/build and backend verify passed; suite is 16/16.
- Remaining: reviews, moving service/order, media optimization and deeper gallery/browser E2E, admin management breadth, and UX acceptance. Deployment guard remains active.

### Moderated reviews follow-up

- Added Flyway V5 and review API: a Guest may submit only after a confirmed viewing time has passed, using that viewing ID and matching email. Each viewing supports one review. Admin approval is required before public display; public DTO omits email and moderation details. Backend calculates approved count and average rating.
- Dev-only seed added four synthetic completed viewings and four explicitly illustrative approved reviews. PostgreSQL integration test covered wrong email, pending invisibility and approval; 16/16 tests passed. Live API showed four approved reviews across visible rooms. Frontend review display, submission form and Admin queue were added; frontend format/typecheck/lint/build passed.
- Remaining: moving service/order, admin management breadth, full browser review journey, media optimization and UX acceptance. No deployment.

### Moving service follow-up

- Added Flyway V6 for Admin-managed packages and moving orders. Backend snapshots package name/price at order creation and enforces transitions. Guest can send an order and check status by order ID and matching email; the lookup email is sent in a POST body. Public DTOs exclude guest addresses and Admin notes. Admin dashboard manages packages and orders. The local dev seed contains one illustrative package and three synthetic orders.
- Real PostgreSQL integration test passed for snapshot pricing, wrong-email denial, and valid/invalid transitions. Backend `spotless:apply verify -q` passed 17/17 tests on `holastay_test`; frontend `format`, `typecheck`, `lint`, `build` passed. Local backend health UP, `/moving` returned 200, live Guest order creation/status lookup and Admin confirmation succeeded; wrong email 404, Guest Admin access 401, invalid transition 409. Smoke order was deleted afterward.
- Remaining: Admin account management, email verification and abuse controls for Guest forms, full browser journeys, media optimization, low-memory and Docker/deployment tests. The deployment guard remains active; no production deploy or paid service was used.
- Edge headless mobile smoke at 390 px rendered `/moving` with one package and two forms, no error alert and `scrollWidth=390`. This checks rendering only; a browser order submission and Admin dashboard journey are still untested.

### Account security checkpoint

- Added server-side account status management for Admin, guarded session revocation when account status or password changes, and a current-password-checked change-password API/UI. Admin cannot suspend Admin accounts through this endpoint. Suspended Landlords' rooms are excluded from public search, detail, quote, reviews, viewing requests and image reads. React has an account page and Admin account list.
- PostgreSQL integration test covers suspension hiding an approved room, quote and image, then reactivation. Backend `spotless:apply verify -q` passed 17/17 tests on `holastay_test`; frontend format check/typecheck/lint/build passed after the final auth-page change. Live disposable-account HTTP test: owned API 200 before suspension, 401 with the old session after suspension, 401 with the old session after password change, 200 after login with the new password. Disposable account was deleted. `/account` SPA route returned 200. Full browser account journey remains untested.
- Business matrix: public room search/details, backend quote, appointments, moderated reviews and moving orders exist and have partial HTTP/PostgreSQL coverage. Admin moderation and verification exist; account suspension is now covered. Map, room comparison, landlord editing/availability controls, reports, account search/filter, email OTP/reset, Google OAuth, unified notifications and AI Assistant remain missing. Review eligibility currently proves a confirmed appointment time passed; it does not prove an actual visit or tenancy. No production readiness claim.

## Active execution checklist — local completion

- [ ] Authentication: email verification, OTP resend/expiry/limits, reset password, Google OIDC configuration and tests, profile management, rate limits and enumeration resistance.
- [ ] Correct review evidence: distinguish confirmed appointment, actual visit and tenancy; align API/UI/tests.
- [ ] Guest: map, comparison, advanced filters, report listing and owner contact.
- [ ] Landlord: edit property/room, occupancy and fees, moderation resubmission, owner statistics.
- [ ] Admin: account search/filter, report handling, real statistics, audit and essential configuration.
- [ ] Shared validation, API errors, notifications and confirmation UI.
- [ ] HolaStay AI: backend-only provider, public-data grounding, disabled state, chat UI, cost and abuse limits.
- [ ] Browser E2E for core journeys and viewport/accessibility checks; persistence and security regression.
- [ ] Update local runbook, integration setup and demo script. Keep deployment blocked until user acceptance.

### Continuation — authentication, listing workflows and assistant

- Implemented pending landlord registration, email OTP verification/resend/expiry/attempt limits, password reset and local Mailpit SMTP testing. A live disposable-account HTTP journey passed register → inbox → verify → login/logout → reset → new login; account was removed afterward. Added basic in-process IP rate limits. Google OIDC remains missing.
- Review creation now requires a Landlord-reported completed visit, rather than merely a past appointment. Public labels distinguish this self-report from independently verified tenancy; no rental-history claim is made. Flyway V7/V8 added without editing earlier migrations.
- Added real-data map and room comparison, optional property coordinates, profile display-name editing, property/room edits, occupancy controls and resubmission rules. A property edit retracts affected listings; a room edit retracts that listing and its verification. Edge mobile map/compare smoke passed at 390 px with 12 markers and no horizontal overflow.
- Added floating Assistant widget and backend-only AI adapter. Provider receives only allowlisted topic words and budget, never private listing/account data or raw user text. Reply facts and room cards come from the public RoomService. Added 10-second timeout and daily/per-IP limits. Native Gemini adapter tested with a local provider stub; real key authenticated against model-list endpoint and `gemini-4-hydrogen` was listed. **No paid or live generation request was made.** Key is only in ignored `.env`; `AI_ENABLED=false` until project billing tier is verified. Google's pricing page lists Hydrogen free-tier input/output, but model-list access alone does not prove this project's billing tier.
- Backend `spotless:apply verify -q` passed 23/23 tests, including PostgreSQL integration on `holastay_test` and Gemini provider stub. Frontend format check, typecheck, lint and build passed. Live local backend after the latest AI adapter change and full browser E2E have not yet been rerun.
- Still open: Google OIDC, listing reports and Admin filters/stats/audit, full shared toast/field validation, broader responsive/browser journeys, provider billing-tier verification, and local acceptance. Deployment guard remains active.

### Gemini live follow-up

- User confirmed this API project is Free tier with billing disabled. Enabled Gemini only in ignored local `.env`. Model-list endpoint authenticated and listed Hydrogen, 3.7 and 3.6 Flash. Hydrogen generation returned Google HTTP 503; 3.7 Flash timed out at 20 seconds; 3.6 Flash returned HTTP 200, so local config uses `gemini-3.6-flash`.
- Live assistant API initially returned 502 because 100/256 output tokens were exhausted by model reasoning before JSON finished. Set minimal thinking and 512 maximum output tokens. A subsequent API request returned HTTP 200 and three real public-room cards from PostgreSQL. Edge browser at 390 px opened the widget, selected a suggested search and displayed three room links, with no horizontal overflow or page JavaScript error.
- Backend `spotless:apply verify -q` passed 23/23 tests after the fix. Frontend format/typecheck/lint/build passed before this backend-only fix. Backend health and frontend HTTP returned 200. These checks do not establish full browser E2E or production readiness.

### UI/UX continuation

- Audited six public routes (`/`, `/rooms`, `/moving`, `/login`, `/register`, `/forgot-password`) at 375, 390, 768, 1280 and 1440 px in Edge: 30/30 had a heading, no horizontal overflow, broken image or page JavaScript error. This is a responsive smoke, not full business E2E.
- Fixed the mobile hero search width and reduced the closed AI widget to a 48 px button on mobile so it obscures less form content. Exposed backend `minRent` in discovery. Browser testing revealed URL updates on every keystroke dropped digits from the price input; search fields now keep drafts and apply together with an inline price-range error. Browser retest passed full `2300000` value in URL.
- Replaced native Admin approve/account lock confirmations with contextual accessible dialogs. Browser logged in as local Admin, opened and canceled both dialogs without mutating data. Added shared Toast UI with deduplication and success/error/info/warning/loading variants; connected core auth, landlord, moderation, account and guest order actions. Login success Toast and login field errors were browser tested. Login/register now show client validation below email/password/name inputs; backend validation remains independent.
- Added tracked `frontend/e2e/public-smoke.mjs` and `npm run test:e2e`. It passed 30 responsive checks plus actual room filter, map, comparison, detail and auth field validation interactions. Frontend `format:check`, `typecheck`, `lint` and `build` passed with no warnings. Backend source/schema was not changed in this UI phase.
- Remaining: Google OIDC credentials/implementation, listing reports, Admin search/stats/audit, landlord amenity management and statistics, broader field validation/Toast coverage, full browser workflows for signup/OTP, landlord editing, moderation, appointments, reviews, moving and persistence. Deployment guard stays active; no production readiness claim.

### Admin workflow continuation

- Added jump navigation and live queue counts to Admin, and jump navigation/counts to Landlord dashboard. Admin pending-list cards now reveal description and every declared fee before approval; missing fees are labeled as undeclared. Browser checked the preview and both dashboards at 375/390/768/1280/1440 px with no horizontal overflow.
- Account search and status filtering now run in PostgreSQL before pagination, restricted to Landlords. Inputs are bounded and validated; SQL wildcard characters in search are escaped. PostgreSQL integration test checks role filtering, status filtering, wildcard escaping and invalid status. Backend `spotless:apply verify -q` passed **24/24 tests**. Live browser Admin search returned one matching active landlord and direct invalid status returned HTTP 400.
- Frontend format check, typecheck, lint, build and public E2E smoke passed after dashboard changes. The Admin browser check only opened and canceled approval/lock dialogs; it did not mutate live listing/account records.
- Still open: Google OIDC, report handling, Admin statistics/audit, amenity and image management, broader validation/toast coverage, and complete business E2E. No deploy or cost.

## 2027-01-01 | Map and discovery catalog

- Shared filtered discovery results across pagination, comparison and map. Single pins navigate directly, grouped pins offer individual links. Reference details show galleries, nearby places and directions. Imported records have no managed landlord or authoritative fee schedule, so booking and quotes remain limited to managed rooms.
- V13 removes identical copies in each gallery and prevents repeat uploads within it. Dev database backed up to ignored scratch/pre-catalog.dump before migration. Removed 75 repeats within galleries and four shared copies locally, retaining images for all 199 listings. Archived 12 duplicate-photo demo rooms locally. The user confirmed the 199 imported records; data verification is distinct from physical inspections and resets on admin edits. Database contents and backup excluded from Git.
- Maven Spotless and verify passed 26/26 with PostgreSQL. Frontend typecheck, lint, format check, build, Edge public smoke (30 responsive checks) and node e2e/catalog.mjs passed (203 unique cards including four samples, 199 map records, 144 locations, single/group navigation and gallery). Local HTTP checks matched all 199 detail payloads and decoded 1,103 distinct photos. Health UP. Tested Leaflet, not live Google Maps. No deployment.

### Hòa Lạc recreation map
- Added 21 recreation pins (35 points total), activity filter and jump-to-place selector. Local OpenStreetMap extracts and published lake coordinates are attributed per record. Unnamed sports grounds use descriptive labels. Public access and opening hours remain unconfirmed.
- Frontend typecheck, lint, format check, build passed. Edge e2e/places.mjs passed for 21/21 Leaflet popups and Google Maps outbound coordinates at 375px. Live Google Maps SDK not tested.

## 2027-01-02 | HolaStay UI skill and guest search

- Added the project-local holastay-ui-ux skill, MIT notice, offline search core and eight selected CSVs from nextlevelbuilder/ui-ux-pro-max-skill at 4904191fb2b6a56c90d6b8cd10c50462a578dd29. Checked lookup for six domains and both stack datasets. AGENTS.md points to this workflow.
- Homepage now selects an available, data-verified map listing with photo and price when possible and uses the same catalog for the map. Improved search targets, skip navigation, reduced motion and image counts. No backend changes.
- Local Mailpit restored, health UP. Frontend lint, format:check, typecheck and build passed. Edge finder.mjs passed keyboard skip, five widths, reduced motion and budget/keyword to detail. Public smoke passed 30 viewport checks and functional assertions. places.mjs passed 21 popups and outbound map coordinates. Desktop home reviewed visually. No new private dashboard or live Google SDK tests. No deployment.

## 2027-01-02 | Homepage and role dashboards

- Replaced the split hero with a user-controlled listing carousel, floating search, quick links and available rooms above the map. Added a responsive shared workspace with separate Admin and Landlord themes, queue counters, role navigation and room title/status filters. Counts use existing API data, landlord filters apply to the loaded collection.
- Edge sign-ins succeeded. Read-only navigation covered all eight Admin and four Landlord sections at 375, 390, 768, 1280 and 1440px (60 checks). Landlord search, empty state, reset and pending shortcut passed. Reviewed mobile and desktop captures. No write operations or backend changes.
- Frontend typecheck, lint, format:check, build and public smoke (30 responsive checks) passed. Finder test initially picked a homepage card during route transition. Waited for the discovery form and reran successfully including carousel, keyboard and search-to-detail. Places (21) and catalog (203 cards, 199 references, 144 locations) passed. Backend health UP. No deployment.

## 2027-01-02 | Unified room detail and editing

- Shared gallery, facts, availability, rent, deposit, nearby places and map directions across managed and reference records. Preserved quote, viewing, review and reporting for managed rooms. V14 adds optional reference description, area and deposit. Missing information stays unknown.
- Admin inventory covers managed rooms with audit on edits. Edits preserve publication and reset verification. Owner edits follow the existing draft and resubmission policy. Map records have no linked landlord. Admin can edit these in the map dashboard. Owner links depend on server checks. Owners and administrators share the managed-room form.
- Spotless and Maven verify passed 28/28 with holastay_test. Frontend format check, lint, typecheck and build passed. Edge public smoke 30 checks, catalog 203 cards/199 references, dashboard 65 section checks and details.mjs passed. Inspected desktop layouts. Detail role tests opened editors without submitting. Isolated browser write harness creation was blocked by execution policy. Persistence covered by transactional backend tests only. Local health UP. No production deployment.

## 2027-01-02 | Local gallery cleanup
- OpenCV matched and restored the requested mark in 1,102 of 1,103 local map photos. The unmatched JPEG and managed room media were left unchanged. Backup, originals, processed files and rollback data are in ignored scratch storage. No photo content is in this commit.
- Verified original dimensions and unchanged pixels outside the inpaint masks. Inpainting estimates occluded details. Lossless WebP grew the map catalog to 612,530,579 bytes. HTTP SHA-256 verification matched all 1,103 photos across 199 listings.
- Versioned image URLs to invalidate browser caches. Format, lint, typecheck and build passed. After a grouped-pin navigation timeout, the Edge catalog test now checks click visibility before activating the link. Rerun passed 203 cards, 199 map listings, 144 locations and gallery navigation. No production deployment.

### Photo revalidation follow-up
- Matched the reported crop to original photo 1064. Live image bytes matched the cleaned local copy. The previous one-day cache policy could retain old content at the same URL. Added content-based ETags, mandatory revalidation and a fresh URL version after backend restart.
- Rechecked all 1,103 HTTP responses against the manifest. A multiscale full-frame scan and visual review of the 12 strongest candidate regions found no further matching logo. No additional inpainting performed. Edge displayed all four images of listing 1 and reloaded the gallery. Verified all four ETags and conditional 304s.
- Spotless and Maven verify passed 28/28. Frontend format, lint, typecheck, build, 30 responsive checks and catalog navigation passed. No deployment.
