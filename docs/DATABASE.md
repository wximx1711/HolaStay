# Database

PostgreSQL is the only target database. Flyway migration `V1__core_schema.sql` creates accounts, properties, rooms, media metadata, verification records and audit logs. V2 adds inspection time and consistency/uniqueness constraints for verification reviews. V3 adds guest viewing requests with private guest contact data and a unique pending slot. V4 records media byte size. V5 adds moderated room reviews tied one-to-one to a viewing request. V6 adds moving packages and orders with immutable package name and price snapshots. JPA uses `ddl-auto=validate`; schema changes require new migration versions.

```mermaid
erDiagram
    users ||--o{ properties : owns
    properties ||--o{ rooms : contains
    rooms ||--o{ room_media : has
    rooms ||--o{ verification_records : reviewed_in
    users ||--o{ verification_records : requests
    users ||--o{ audit_logs : performs
    rooms ||--o{ viewing_requests : receives
    rooms ||--o{ room_reviews : receives
    viewing_requests ||--o| room_reviews : supports
    moving_packages ||--o{ moving_orders : selected_for
    users ||--o{ moving_orders : handles
```

Money uses integer VND (`BIGINT`). Timestamps use UTC-aware `TIMESTAMPTZ`. New rooms default to `DRAFT`, `UNVERIFIED` and `visible=false`. `listing_status`, `occupancy_status` and `verification_status` are separate. Public queries require `APPROVED` and `visible=true`.

The current schema is an initial slice. System configurations, email verification, operational payment records and evidence access need additional migrations before the application can be used for real operations. On the local development profile only, an explicitly enabled seed creates four synthetic landlords, four properties and 24 rooms. It requires a local password in `DEV_SEED_PASSWORD`; no real personal data or production seed is included.

Local databases are `holastay_dev` and `holastay_test`, owned by a non-superuser role. The real PostgreSQL 17.12 migrations to V5 and JPA schema validation passed on both. The integration test runs against `holastay_test` and rolls back business data after each test. Viewing guest email is returned only through an owner-scoped Landlord API, never through public room DTOs. Room images are stored under ignored `backend/uploads/` in local development; the database holds generated storage keys and safe metadata. Public image reads require an approved visible room.

Review author email and moderation details are private. Public review DTOs include only display name, rating, text and timestamp. Ratings are calculated from approved reviews only. The seed inserts four explicitly illustrative reviews backed by synthetic completed viewing records; no production review seed exists.

Moving package prices are editable only by Admin. Each order copies the selected package name and price when submitted, so later edits do not change the stored price. Guest status lookup uses a POST body containing the order email; the public response omits addresses and Admin notes. The development seed adds one illustrative package and three synthetic orders. No production moving seed exists.
