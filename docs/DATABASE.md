# Database

PostgreSQL is the only target database. Flyway migration `V1__core_schema.sql` creates accounts, properties, rooms, media metadata, verification records and audit logs. JPA uses `ddl-auto=validate`; schema changes require new migration versions.

```mermaid
erDiagram
    users ||--o{ properties : owns
    properties ||--o{ rooms : contains
    rooms ||--o{ room_media : has
    rooms ||--o{ verification_records : reviewed_in
    users ||--o{ verification_records : requests
    users ||--o{ audit_logs : performs
```

Money uses integer VND (`BIGINT`). Timestamps use UTC-aware `TIMESTAMPTZ`. New rooms default to `DRAFT`, `UNVERIFIED` and `visible=false`. `listing_status`, `occupancy_status` and `verification_status` are separate. Public queries require `APPROVED` and `visible=true`.

The current schema is an initial slice. Reviews, bookings, moving orders, configurations and evidence access need additional migrations before the application can be used for real operations. No development seed has been added; sample room records must be anonymized before use.
