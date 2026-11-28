# VPS deployment (draft)

Target: one Docker image serving React and Spring Boot, PostgreSQL on a private Compose network, and Caddy or Nginx as TLS reverse proxy. Persist database and media volumes, restrict inbound ports to HTTPS/SSH, and do not publish PostgreSQL. Back up PostgreSQL and media before Flyway migrations. Test restore on a separate instance.

The current stack does not yet include production Compose, reverse proxy, backup scripts or a verified restore. Do not use it for live customer data until those are implemented and tested.
