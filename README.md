# ShivanshPortfolio

Next.js App Router and React 19 portfolio featuring a recruiter experience and a freelance experience, with original animated voxel scenery and scroll-reactive graphics. Both public modes are available from the homepage or via `/?mode=job` and `/?mode=freelance`.

## Local development

Requires Node.js 20.9+ (Node 22 or later recommended).

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The public portfolio works without a database using initial content. The admin and contact submission API deliberately fail closed until configuration is complete.

## First-time CMS setup

1. Create a dedicated [Neon Postgres](https://console.neon.tech/) project (or an isolated database in your existing Neon project). In the Neon Console select Connect, enable the pooled connection option, and copy the private PostgreSQL URL. Do not share it or commit it. Use a role dedicated to this database with permission to create the portfolio schema and its tables. Remote connections enforce TLS certificate and hostname verification.
2. Copy `.env.example` to `.env.local` for local development. Set `DATABASE_URL` to your private pooled Neon connection string. Never commit your credentials.
3. Run `npm run admin:credentials` **privately** in your terminal. It generates a strong admin password, scrypt password hash, time-based authenticator secret, and security key. Save the password in a password manager. Add the generated secret to an authenticator app as a time-based account (SHA1, 6 digits, 30 seconds). Keep a secure offline recovery copy.
4. Set `ADMIN_PASSWORD_HASH`, `ADMIN_TOTP_SECRET`, and `ADMIN_SECURITY_KEY` from the generated values. Set `APP_ORIGIN` to the exact canonical URL (no trailing slash), e.g. `http://localhost:3000` locally or `https://shivanshsaxena.dev` if that is the deployed canonical hostname.
5. Restart Next.js. Open `/admin`, sign in with the generated password and current authenticator code, edit the content, and select **Publish changes**. The first database access automatically creates the isolated `portfolio` PostgreSQL schema and its tables; no manual SQL migration is required.

Use a new authenticator code for each login. After the first login, open **Security settings** to choose your own password, replace the authenticator, or sign out all sessions. Each change requires the current password and a fresh authenticator code; replacing 2FA also requires proof of the new authenticator. The password must be at least 12 characters. Changes revoke all sessions immediately. New password hashes and the encrypted authenticator secret are saved in `portfolio.admin_credentials`, protected by `ADMIN_SECURITY_KEY`, without a code change or redeployment. Keep that root key and the Vercel bootstrap variables private. If locked out, regenerate all three bootstrap credentials privately, replace them in Vercel, and redeploy; their new generation intentionally overrides the database credentials. There is no public password reset or registration endpoint. Do not roll back to a release that predates database-backed credentials, since it would accept the old bootstrap credentials.

## Content management

The dashboard edits both portfolio modes: identity, profile links, chooser copy, recruiter/freelancer hero and contact copy, inquiry types, metrics, projects, experience, skills, education, certifications, client case studies, services and freelance process. Lists support adding, removing and reordering; image fields accept HTTPS URLs. Unsaved edits remain in the current browser tab. Publishing validates the full document on the server and updates one versioned database record; conflicting edits are rejected instead of silently overwritten. Refresh the public page to see the latest content. Layout, animation rendering and application code remain in source control.

If the database is unavailable, the public portfolio uses the initial built-in content rather than failing to render; administrative writes and inquiry submissions return an error instead of claiming success.

## Contact form and data storage

The previous contact form only opened a pre-filled email draft. There are no historical submissions stored by that version. With the new CMS enabled, both public forms send data to `POST /api/inquiries` and persist it in your configured Neon PostgreSQL database, specifically `portfolio.inquiries`.

| PostgreSQL table (portfolio schema) | Purpose | Retention |
| --- | --- | --- |
| `portfolio_content` | Published content and revision | Until replaced |
| `inquiries` | Name, email, inquiry type, portfolio mode, message, status, timestamps | 180 days or manual deletion |
| `admin_sessions` | Hashed session identifiers and expiration | Maximum 8 hours |
| `rate_limits` | Atomic request counters and expiration | Short-lived |
| `admin_state` | Latest accepted authenticator counter per credential generation | Until removed by operator |
| `admin_credentials` | Owner password hash and encrypted authenticator override, linked to Vercel bootstrap generation | Until replaced |
| `audit_events` | Authentication and management activity, without message bodies or credentials | 90 days |

Expired inquiry and audit records are immediately excluded from reads. PostgreSQL rows are removed by the application's activity-driven retention cleanup (at most once per hour per running instance; if there is no traffic, deletion waits until the next database request). Sessions also expire after 30 minutes of inactivity. For strict wall-clock deletion, run a scheduled cleanup job against Neon. The dashboard's Inquiry inbox supports reading, archiving, restoring, deleting, and replying via the installed email client. No email is automatically sent. Without configuration, the public form offers a direct email link instead. Neon backups and restoration are the operator's responsibility.

## Security controls

- Owner-only password and mandatory TOTP; salted memory-hard scrypt hashes; TOTP replay prevention.
- Security settings require password and fresh TOTP verification, use independent persisted rate limits and serialize credential changes with logins. Authenticator enrollment tickets are session-bound and expire after ten minutes; new secrets are encrypted with AES-256-GCM at rest. Credential changes revoke all existing sessions.
- Opaque randomly generated sessions with hashed database identifiers, HTTP-only SameSite Strict cookies, Secure host-only cookies on HTTPS, 30-minute idle expiration and 8-hour absolute expiration; server-side logout.
- Authentication on every administrative API, exact-origin validation for mutations, JSON-only bounded request bodies, allowlisted data schemas and HTTPS-only links, optimistic concurrency, and no public access to inquiry records.
- Database-backed rate limiting shared across instances: login 5 attempts per IP and 25 globally per 15 minutes; admin API 180 requests per IP per minute; publish 15 per minute; contact 5 per IP per 15 minutes, 3 per email per hour, 150 globally per hour. Fixed windows may permit bursts at their boundary. Limits fail closed on database outages; network-level DDoS mitigation is a separate hosting concern.
- Inquiry honeypot, minimal audit events, nonce-based script CSP, frame denial, content type sniffing protection, HSTS in production, no-store and noindex admin pages.

Use an HTTPS production origin and Vercel's platform-provided client IP header. On another host, configure `TRUSTED_IP_HEADER` only if the trusted reverse proxy removes any incoming copy and overwrites it; otherwise clients share a conservative fallback identity. Configure a hosting firewall/WAF and monitor abuse as needed. These measures are defense in depth, not a guarantee against all threats or an independent penetration test.

## Deployment

Deploy as a Next.js project on Vercel. Set the private Neon `DATABASE_URL` and admin environment variables under Project Settings > Environment Variables, for the correct deployment environment. Set `APP_ORIGIN` to the actual HTTPS canonical domain, and redirect other hostnames to it. Deploy again after changing configuration. Use separate Neon branches/databases and credentials for preview and production deployments. Verify `/admin`, publishing, and a real contact submission before announcing the CMS upgrade. Never put database or admin secrets under a `NEXT_PUBLIC_` variable.

## Optional AI assistant

The browser's local assistant uses published portfolio content. To enable optional OpenRouter-backed replies, configure `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` and `NEXT_PUBLIC_PORTFOLIO_AI_ENABLED=true`, plus the configured database/security environment. The server validates payloads, uses shared rate counters and does not include administrative records or inquiries. Visitor chat messages are sent to OpenRouter only when remote AI is enabled.

## Verification

```sh
npm test
npm run build
npm run test:browser
npm run test:admin
```

Browser tests require Chrome (or set `PORTFOLIO_BROWSER_CHANNEL=msedge` / `PORTFOLIO_BROWSER_PATH`). The admin integration test starts an isolated in-memory PostgreSQL engine (PGlite) with a local PostgreSQL wire-protocol socket and a production server with random credentials. It exercises authentication, publishing, inquiry persistence, retention and rate limits, then cleans up. No Neon account or remote database is contacted by the test. Optional `PORTFOLIO_SCREENSHOTS_DIR` saves review screenshots. Never run this test against a production database.

## Project layout

- `app/page.jsx`, `components/Portfolio.jsx`, `components/Freelance.jsx`: the public portfolio.
- `app/admin/page.jsx`, `components/AdminDashboard.jsx`, `components/admin.css`: the responsive management interface.
- `lib/cms-schema.js`, `lib/db.js`: typed content schema and persistence.
- `lib/security.js`, `lib/admin-auth.js`, `proxy.js`: authentication, rate limiting, CSP and request safeguards.
- `app/api/admin/`, `app/api/inquiries/`: private administration and public submission endpoints.
- `scripts/admin-credentials.mjs`: local credential generator.
- `tests/`: unit and production-browser tests.
