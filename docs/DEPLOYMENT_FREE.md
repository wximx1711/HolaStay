# Free-tier deployment (draft; not yet approved for live use)

Render Free can run one Docker web service. Set a Supabase PostgreSQL JDBC URL in `DATABASE_URL`, database user/password as secret environment variables, `COOKIE_SECURE=true`, and `SPRING_PROFILES_ACTIVE=prod`. The service listens on Render's `PORT`. For initial admin creation only, set `ADMIN_BOOTSTRAP_EMAIL` and a strong `ADMIN_BOOTSTRAP_PASSWORD`, verify login, then remove those variables. No admin is created by default.

**Do not deploy the current combined artifact as a public service.** The frontend remains the legacy demo and includes localStorage data and a client-side admin screen. Authentication and API integration are incomplete. This file describes target configuration, not a verified production procedure.

Use a private repository only after authorization. Never commit `.env`, Supabase credentials, investor documents or survey data. Render Free disk is ephemeral; uploads require external object storage before use. Confirm Supabase connection string uses TLS and a compatible pooler mode. Keep database backups outside the provider. Recheck [Render Free limits](https://render.com/docs/free) and [Supabase pricing](https://supabase.com/pricing) before creating accounts.
