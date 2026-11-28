# Project audit — 2026-11-29

## Baseline

React 19, Vite 8, TypeScript 6 single-page demo. No backend, database, authentication, server-side authorization, or real order persistence. `npm run build` passes; `npm run lint` exits successfully with 21 warnings. Production dependency audit reports zero high-severity findings. Node 22, npm 10, Java 25, Maven 3.9 and Git are available; Docker and `psql` are absent from PATH.

## Critical findings

1. `/admin` is unrestricted; role is a client-side switch. Browser storage performs all room CRUD.
2. The frontend bundle includes the complete seeded room objects, including hidden rooms, full Zalo numbers and internal verification notes.
3. New rooms are automatically marked verified; guest reviews can self-assert a verified tenancy.
4. Viewing and moving forms show success without a server record.
5. Leaflet popup HTML interpolates room fields; user-controlled values require safe DOM rendering or escaping.
6. Large initial JS chunk (671 kB). There are no automated tests or deployment checks.

## Data classification

Internal only: investor reports, budget, cash flow, valuation, partnership terms, research responses, team identifiers, verification evidence and notes, applicant contacts and private media. Do not copy root DOCX/PDF, scratch files or generated text extracts into deployment images. Public room DTOs must be allowlisted.

## Source of truth

The 76-page pitch deck describes target milestones and financial assumptions, not completed operations. Product priorities are room discovery, independently verified listings, full-cost estimates, viewing enquiries and moving requests. The current code is a demo, so operational claims must be verified before publication.

## Current blockers

No Docker or local PostgreSQL client is available in this environment. Database-backed integration and Compose smoke tests cannot yet be marked passed.
