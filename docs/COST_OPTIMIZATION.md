# Cost controls — checked 2026-11-29

| Service | Free allowance and operational risk | Official source |
| --- | --- | --- |
| Render Free Web Service | 750 instance hours/workspace/month; 512 MB RAM; sleeps after 15 minutes idle and cold start can take about a minute. Filesystem is ephemeral. Free service is for trials, not availability-sensitive production. | https://render.com/docs/free |
| Supabase Free PostgreSQL | 500 MB database quota; Free projects can pause after a week of low activity. No included automatic backups. Maintain independent backups. | https://supabase.com/pricing and https://supabase.com/docs/guides/platform/free-project-pausing |
| Supabase Free Storage | 1 GB file storage; 5 GB uncached and 5 GB cached egress in current plan. Store private evidence in a private bucket and enforce access at the backend. | https://supabase.com/pricing and https://supabase.com/docs/guides/storage/serving/bandwidth |

No provider has been connected or billed. Pricing and limits can change; recheck before deployment. Render's outbound SMTP ports are blocked on Free, so email must use a configured HTTPS provider or remain explicitly unsent. Render Free local disk must never hold durable uploads. Do not use keep-awake traffic to bypass idling policies.

Current app limits: Hikari max 4/min idle 0, public room pages max 30 records. Image upload, rate limits and backup automation are not implemented yet. The 512 MB target has not been measured. Upgrade only after observing memory, cold start, storage and actual users; a single VPS with PostgreSQL and persistent storage is the intended low-cost migration path.
