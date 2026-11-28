# Architecture

The source is a monorepo with independent `frontend` and `backend`. A combined deployment copies the Vite build into Spring Boot static resources. Public assets are served at `/`; REST endpoints live under `/api/v1`. API routes have their own error contract and never receive SPA fallback.

The backend is a modular monolith. Controllers accept validated DTOs, services enforce workflow and ownership, repositories access PostgreSQL. Flyway owns schema changes. Public DTOs explicitly allowlist fields. Authentication uses same-origin HTTP-only sessions and CSRF tokens. Guest needs no account.

`DATABASE_URL` and credentials configure PostgreSQL without relying on provider APIs. Storage must support local persistent disk on VPS and S3-compatible object storage for ephemeral hosting. A missing email provider never converts a failed send into a successful status.

Resource defaults target a small container: low Hikari connection count, bounded pagination and no separate cache or worker. Actual 512 MB operation remains unverified until measured. See `docs/COST_OPTIMIZATION.md` for provider limits.
