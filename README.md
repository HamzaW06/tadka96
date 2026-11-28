# Tadka 96 — Restaurant Website

Website and staff dashboard for **Tadka 96**, a Halal Indian fusion restaurant in League City, TX.

- **Public site:** home, menu (search + dietary filters), online ordering links, catering requests, gallery, about, FAQ, contact.
- **Staff dashboard (`/admin`):** edit dishes, prices and photos; mark items sold out; post specials; set weekly hours, holiday closures and announcement banners; read messages and track catering leads; export email subscribers; manage staff logins.

👉 **Restaurant staff:** see the plain-language **[Owner's Guide](docs/OWNER_GUIDE.md)**.

Stack: Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Prisma + PostgreSQL · Auth.js v5 · Zod · sharp.

---

## Quick start (local)

Requires Node 18.18+ and a PostgreSQL database (a free [Neon](https://neon.tech) database works, or `docker run -e POSTGRES_PASSWORD=pw -p 5432:5432 postgres`).

```bash
npm install
cp .env.example .env      # then fill in DATABASE_URL and AUTH_SECRET
npm run db:push           # create tables
npm run db:seed           # admin account, settings and the full menu
npm run dev               # http://localhost:3000  (dashboard at /admin)
```

The first admin account uses `ADMIN_EMAIL` / `ADMIN_PASSWORD`. If no password is set, a random one is generated and printed once in the seed/build output — sign in and change it under **Account & Staff**.

## Deploying

`npm run build` does everything needed on a fresh or existing database:

1. `prisma generate`
2. `scripts/prepare-db.mjs` → `prisma db push` (applies schema changes; **refuses** anything that would delete data) and the idempotent seed (adds missing settings, creates the first admin if none exists, seeds the menu only into an empty database)
3. `next build`

Set `SKIP_DB_SYNC=1` to build without a database connection.

### Vercel (recommended)
1. Create a Postgres database (Vercel → Storage → Neon, or neon.tech). The Neon integration adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED`; schema changes automatically use the unpooled one.
2. Import the repo in Vercel and set `AUTH_SECRET` (and optionally `RESEND_API_KEY`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`). `NEXT_PUBLIC_SITE_URL` is optional on Vercel — the production domain is detected automatically.
3. Leave **Settings → Build & Deployment → Build Command** empty (or `npm run build`). A custom command such as `prisma generate && next build` skips the database sync and new features will fail.
4. Deploy. Vercel Analytics is enabled automatically on Vercel.

### Replit / any Node host
`.replit` is configured (`npm run build`, then `npm run start` on `$PORT`). Add the same variables as Secrets. Works on any long-running Node host as well.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `AUTH_SECRET` | ✅ | Signs admin sessions (`openssl rand -base64 32`). `NEXTAUTH_SECRET` also accepted |
| `NEXT_PUBLIC_SITE_URL` | ✅ (auto on Vercel) | Canonical URL for SEO, sitemap and email links |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | – | First admin account (only used when no admin exists) |
| `ADMIN_RESET_PASSWORD` | – | `true` + the two above → resets that account's password on next build. Remove afterwards |
| `RESEND_API_KEY` / `NOTIFY_FROM` | – | Email alerts for new messages & catering requests via [Resend](https://resend.com) |
| `SKIP_DB_SYNC` | – | `1` to skip schema sync/seed during build |

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Develop / build (incl. DB sync) / serve on `$PORT` |
| `npm run lint` / `typecheck` | ESLint / TypeScript |
| `npm run db:push` | Apply schema to the database |
| `npm run db:seed` | Safe, idempotent seed (never deletes data) |
| `npm run db:reset` | **Wipes everything** and reseeds (refuses in production without `--force`) |
| `npm run db:studio` | Prisma Studio |

## How it works

- **Content lives in the database.** Hours, phone, address, links, taglines, reviews and banners are `Setting` rows edited in the dashboard; `src/lib/settings-defaults.ts` holds defaults, `src/lib/settings.ts` parses them. Nothing customer-facing is hard-coded.
- **Caching:** public pages are statically rendered and cached (`unstable_cache` with tags `menu`, `settings`, `specials`). Every admin write calls `revalidateSite()` so changes go live immediately; out-of-band DB edits show up within 5 minutes.
- **Open/closed status** (`src/lib/hours.ts`) is computed in the visitor's browser in the restaurant's timezone, including holiday dates, "temporarily closed" and late-night hours.
- **Photo uploads** are resized/auto-rotated/stripped of EXIF by `sharp`, stored as WebP in the `Image` table, and served from `/media/<id>` with immutable caching — works on read-only serverless filesystems.
- **Auth:** credentials login with bcrypt; `src/lib/auth.config.ts` is the edge-safe config used by middleware, `src/lib/auth.ts` adds the DB-backed provider. Removing a staff account revokes their session.
- **Forms** (contact, catering, newsletter) are validated with Zod, rate-limited per IP and protected by a honeypot field.

```
src/
├── app/
│   ├── (site)/          public pages (shared navbar/footer layout)
│   ├── admin/           login + (protected) dashboard pages
│   ├── api/             public form endpoints + /api/admin/* (auth required)
│   ├── media/[id]/      uploaded photos
│   └── icon.tsx, opengraph-image.tsx, manifest.ts, sitemap.ts, robots.ts
├── components/          home/, menu/, layout/, admin/, ui/
└── lib/                 settings, hours, data loaders, auth, validation, notify
prisma/                  schema, seed, menu photo/vegetarian data
scripts/prepare-db.mjs   build-time schema sync + seed
```

## Troubleshooting

- **`/admin` keeps redirecting / "UntrustedHost" in logs** — fixed: `trustHost` is enabled in `auth.config.ts`. Make sure `AUTH_SECRET` is set.
- **"MissingSecret" error** — set `AUTH_SECRET`.
- **Build fails at "Database sync failed"** — check `DATABASE_URL`; with Neon use the direct (non-pooled) connection string if `db push` times out.
- **Locked out of the dashboard** — use `ADMIN_RESET_PASSWORD` (see table above).
