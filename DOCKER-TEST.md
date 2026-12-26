# DramaCom Docker test

This is an isolated test deployment. It does not change the live Turc Drama site, its domain, Netlify configuration, or production database.

## Requirements
- Docker Engine with the Compose plugin
- A TMDB API key
- A strong unique database password, AUTH_SECRET, and CRON_SECRET

## Start
1. Copy `.env.docker.example` to `.env`.
2. Replace every placeholder with private values. Generate secrets with `openssl rand -base64 32`.
3. Run `docker compose up -d --build`.
4. Open `http://localhost:3000`.

The Compose file creates a separate PostgreSQL volume named `dramacom_postgres`. The application runs Prisma schema synchronization against this test database on startup. Use only a fresh test database for this initial trial; review and use versioned Prisma migrations before any production migration.

## Inspect and stop
- Logs: `docker compose logs -f app`
- Stop containers: `docker compose down`
- Stop and delete the disposable test database: `docker compose down -v`

Do not run `docker compose down -v` if you need to keep test data.

## Before a VPS production launch
- Configure a domain and HTTPS reverse proxy.
- Set private environment variables on the server.
- Establish automated off-server database backups and test restoration.
- Replace startup `prisma db push` with reviewed, versioned migrations.
- Review admin account creation and scheduled sync jobs.
- Never copy production credentials into this repository or a test environment.
