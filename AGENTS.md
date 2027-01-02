# HolaStay development rules

Continue from `docs/PROGRESS.md`; read `docs/PROJECT_AUDIT.md` and `docs/IMPLEMENTATION_PLAN.md` before changing architecture. The original pitch and research files are internal and ignored by Git. Never copy them into frontend assets, containers or public API responses.

Keep React/Vite and Spring Boot/PostgreSQL as independent source modules and one combined deployment artifact. Use feature modules, DTO allowlists, server-side role checks and object ownership on every private operation. Guest may view only approved, visible rooms. A landlord cannot approve or verify their own listing. The backend alone calculates authoritative prices.

All schema changes use new Flyway versions. Never edit an applied migration. No production demo seed or default admin. No secrets in source, `VITE_*` variables, logs or browser storage. Keep development/test/production databases separate.

Run available build, lint, format and tests after each significant change; record exact results and remaining blockers in `docs/PROGRESS.md`. Do not report Docker, PostgreSQL integration, low-memory or deployment checks as passed unless actually run. Do not create a remote, deploy, or spend money without explicit authorization.

## UI and UX
For frontend UI work, read and apply [.agents/skills/holastay-ui-ux/SKILL.md](.agents/skills/holastay-ui-ux/SKILL.md). It contains the project design conventions, offline lookup commands and browser acceptance checklist.
