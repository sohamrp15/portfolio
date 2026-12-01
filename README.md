# Soham Patadia · Portfolio

Personal site of **Soham Patadia**, Senior Software Engineer (.NET Core & Angular).
A prerendered Angular front end plus a small, hardened ASP.NET Core API for the contact form.

![Portfolio hero](docs/screenshots/desktop-hero.png)

[![Frontend](https://github.com/sohamrp15/portfolio/actions/workflows/frontend.yml/badge.svg)](https://github.com/sohamrp15/portfolio/actions/workflows/frontend.yml)
[![API](https://github.com/sohamrp15/portfolio/actions/workflows/api.yml/badge.svg)](https://github.com/sohamrp15/portfolio/actions/workflows/api.yml)

## Architecture

```
Browser ──► Vercel (static, prerendered HTML)            portfolio-frontend/
   │
   └── POST /api/contact ──► Render / Fly.io (Docker)    Portfolio.API/
                               ├─► Resend  (email to inbox)
                               └─► Neon Postgres (copy of every message)
```

- **Content is data, not a database.** Everything the site says lives in
  [`portfolio-frontend/src/app/data/profile.ts`](portfolio-frontend/src/app/data/profile.ts)
  and is prerendered to static HTML at build time: instant loads, full SEO, zero hosting cost.
- **The API does one job well:** validate, rate-limit and deliver contact messages. It keeps working
  if either the email provider or the database is down, and returns 503 only if both are.
- **Free-tier friendly:** the API may sleep when idle, so the site pings `/health` as the visitor
  scrolls toward the form; it's awake by the time they press Send.

## Stack

| Part | Tech |
| --- | --- |
| Front end | Angular 21 (standalone, signals, zoneless), Tailwind CSS 4, SSG prerendering, incremental hydration |
| API | ASP.NET Core 10, EF Core 10 + PostgreSQL (Npgsql), built-in rate limiting, Resend HTTP API |
| Tests | Vitest (front end), xUnit + `WebApplicationFactory` (API) |
| Delivery | GitHub Actions, Docker, Vercel, Render/Fly.io, Dependabot |

## Run locally

Prerequisites: Node 22+, .NET SDK 10.

```bash
# API → http://localhost:5080 (works without a database or email key; messages are logged)
cd Portfolio.API
dotnet run

# Front end → http://localhost:4200 (talks to the local API)
cd portfolio-frontend
npm install
npm start
```

Optional local Postgres: `docker compose up -d`, then set `ConnectionStrings__Portfolio` (see [`.env.example`](.env.example)).

Tests:

```bash
dotnet test Portfolio.sln
cd portfolio-frontend && npx ng test --watch=false
```

## Configuration

Secrets are **never** committed. `appsettings.json` ships with empty values; real ones come from
environment variables on the host (or `dotnet user-secrets` locally). See [`.env.example`](.env.example).

| Variable | Purpose |
| --- | --- |
| `Resend__ApiKey` | Resend API key used to email contact messages |
| `Resend__To` | Inbox that receives messages |
| `ConnectionStrings__Portfolio` | PostgreSQL connection string (optional) |
| `Cors__AllowedOrigins__0` | The deployed site origin, e.g. `https://your-site.vercel.app` |

Front end: set `apiUrl` in [`src/environments/environment.ts`](portfolio-frontend/src/environments/environment.ts).
If it's empty, the contact form falls back to opening the visitor's email app.

## Deploy

1. **Front end (Vercel):** import the repo, set *Root Directory* to `portfolio-frontend`. `vercel.json` handles build, output, caching and security headers.
2. **Database (Neon):** create a free project and copy the *.NET* connection string.
3. **Email (Resend):** create a free account and an API key. Sending from `onboarding@resend.dev` to your own address works without a domain.
4. **API (Render):** new *Web Service* → this repo → *Root Directory* `Portfolio.API`, runtime *Docker*, health check path `/health`. Add the environment variables above. Migrations run on start.
5. Put the API URL into `environment.ts`, and the site URL into `Cors__AllowedOrigins__0`, `index.html` (canonical/OG tags), `robots.txt` and `sitemap.xml`.

## Security notes

- Rate limit: 5 messages per IP per 15 minutes (configurable); honeypot field silently drops bots.
- All visitor input is validated server-side and HTML-encoded before it reaches the email.
- Strict CORS (POST only, configured origins), security headers on both API and site, 16 KB request cap.
- Container runs as a non-root user.

## License

Code is MIT-licensed (see [LICENSE](LICENSE)). The written content, resume and personal details are © Soham Patadia and not covered by the license.
