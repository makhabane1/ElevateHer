# ElevateHer

**Elevating Women. Empowering Futures.**

ElevateHer is a career-development platform for women entering, learning, and
growing in technology. It combines structured learning, career pathways,
mentorship, community, interview preparation, portfolios, and sourced job
opportunities in one application.

## What the platform includes

- **Account and onboarding** — Supabase authentication, learner profiles, career
  interests, goals, and pathway selection.
- **Dashboard** — a personalised overview of learning progress, applications,
  achievements, and other platform activity.
- **Learning Academy** — course catalogue, lessons, enrolment, progress,
  challenges, quizzes, and certificates.
- **Career pathways** — seeded technology career roadmaps, skills, roles, and
  learning recommendations.
- **Mentorship** — mentor applications and approvals, mentor discovery,
  mentorship requests, sessions, goals, notes, and feedback.
- **Community** — groups, posts, comments, reactions, announcements, and
  moderation/reporting tools.
- **Career Centre** — private text-based CV and cover-letter documents,
  application tracking, saved interview answers, and interview practice.
- **Interview recording** — record an answer using a camera and microphone or
  microphone only, replay it, download it, or delete it. Recordings are kept in
  the current browser page only; they are not uploaded or saved to Supabase.
  Download a recording before leaving the page if you want to keep it.
- **Opportunities Hub** — admin-published opportunities and optional South
  African technology job listings imported from the Adzuna API. Learners can
  filter, save, and track applications.
- **Portfolio and achievements** — manage projects, publish a portfolio, and
  view badges and certificates.
- **Admin tools** — manage users and roles, courses, mentor applications,
  opportunities, community moderation, and platform settings.

## Technology

- **Next.js 15 App Router**, React 19, and TypeScript
- **Tailwind CSS** with the ElevateHer design tokens and system font fallbacks
- **Supabase** for PostgreSQL, authentication, storage, and row-level security
- **Zod** for validation; **Lucide React**, **date-fns**, **Framer Motion**, and
  **Recharts** for interface components and data visualisation
- **Adzuna API** as an optional, server-side job-listing source

## Requirements

- Node.js 18.18 or newer (Node.js 20 LTS recommended)
- npm
- A Supabase project for authentication and database-backed features
- Optional: Adzuna API credentials to import job listings

## Set up locally

### 1. Get the code and install dependencies

```bash
git clone https://github.com/makhabane1/ElevateHer.git
cd ElevateHer
npm ci
```

If you do not have the committed lockfile available, use `npm install`.

### 2. Create and configure Supabase

Create a project at [supabase.com](https://supabase.com). In the Supabase
dashboard, open **Project Settings → API** and copy the project URL and
publishable/anon key.

Apply the SQL migrations from `supabase/migrations/` **in filename order**.
You can run each file in the Supabase SQL Editor:

1. [`0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql)
   creates the tables, indexes, policies, storage buckets, triggers, and
   starter content such as career pathways, courses, and achievements.
2. [`0002_grants.sql`](supabase/migrations/0002_grants.sql) grants the API
   database privileges; row-level security policies continue to control access.
3. [`0003_opportunity_feeds.sql`](supabase/migrations/0003_opportunity_feeds.sql)
   adds source identifiers and sync timestamps for feed listings, plus support
   for listings whose work mode is not specified.

The application expects these migrations to be applied before using
database-backed features.

### 3. Create the local environment file

Copy the example file:

**PowerShell**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux**

```bash
cp .env.example .env.local
```

Set at least the Supabase project URL and public anon/publishable key:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL used by the app. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public Supabase key used with RLS. This is exposed to the browser. |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Server-only privileged key. Required for importing Adzuna listings; never expose it with a `NEXT_PUBLIC_` prefix. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical site URL used for password-reset links, `robots.txt`, and the sitemap. Use `http://localhost:3000` locally and your HTTPS domain in production. |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | No | Contact address shown on the public contact page. |
| `ADZUNA_APP_ID` | No | Adzuna API application ID; required to import jobs. |
| `ADZUNA_APP_KEY` | No | Adzuna API key; required to import jobs. Keep it server-side. |
| `CRON_SECRET` | No | Bearer token protecting the scheduled job-sync endpoint. Required for scheduled syncs. |

The example file includes blank entries for optional values. Do not commit
`.env.local`, `.env`, or any real API/service-role credentials.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If port 3000 is already
occupied, Next.js may select another port and print its URL in the terminal.

Without valid Supabase settings, public pages may load, but protected
database-backed pages redirect to sign-in with a configuration error.

## Create the first administrator

1. Register an account through `/join`.
2. In the Supabase SQL Editor, promote that account:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'you@example.com';
   ```

3. Sign in again and open `/admin`.

After the first administrator is created, use the protected Admin interface for
routine user-role and content management. Do not promote accounts you do not
control.

## Import South African job listings

The integration uses the official [Adzuna API](https://developer.adzuna.com/overview);
it does not scrape job-board pages.

1. Register with Adzuna and obtain an app ID and key.
2. Apply migration `0003_opportunity_feeds.sql`.
3. Set `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in the
   server environment.
4. To enable scheduled syncs, set a long random `CRON_SECRET` locally and in
   the deployment environment. One way to generate a secret is:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. As an administrator, use **Admin → Opportunities → Sync now** for a manual
   sync.

The importer searches Adzuna for each career pathway in South Africa, upserts
listings by their source ID, and marks feed listings that have not been seen for
14 days as unpublished. Imported listings show Adzuna as their source and link
to the provider's application URL. If the import credentials or service-role key
are missing, the admin sync reports a setup error rather than inserting
placeholder listings.

### Scheduled sync

[`vercel.json`](vercel.json) configures a daily Vercel Cron request to
`/api/cron/opportunities` at **06:00 UTC**. The endpoint accepts only requests
with `Authorization: Bearer <CRON_SECRET>`.

For Vercel, configure the same `CRON_SECRET`, Adzuna credentials, and
`SUPABASE_SERVICE_ROLE_KEY` in the project environment variables. Vercel Cron
jobs run on production deployments. For another hosting provider, configure a
daily scheduled GET request with the same Authorization header.

Example manual request:

```bash
curl --fail-with-body \
  -H "Authorization: Bearer $CRON_SECRET" \
  https://your-domain.example/api/cron/opportunities
```

## Deploy

For a Vercel deployment:

1. Import the GitHub repository into Vercel and use the standard Next.js build
   settings.
2. Add the required Supabase environment variables and set
   `NEXT_PUBLIC_SITE_URL` to the production HTTPS origin.
3. If enabling job imports, add `SUPABASE_SERVICE_ROLE_KEY`, `ADZUNA_APP_ID`,
   `ADZUNA_APP_KEY`, and `CRON_SECRET` as server environment variables. Do not
   prefix these secrets with `NEXT_PUBLIC_`.
4. Apply the database migrations to the production Supabase project.
5. In Supabase Auth, set the production Site URL and allow the password-reset
   redirect URL, for example `https://your-domain.example/auth/reset`.
6. Deploy to production and confirm sign-in, password-reset links, and
   database-backed pages work. Vercel Cron runs from production deployments.

For a Netlify deployment:

1. Connect `makhabane1/ElevateHer` to Netlify and use the repository root as the
   base directory. The checked-in `netlify.toml` configures `npm run build`, the
   `.next` publish directory, and Netlify's Next.js plugin. Do not select
   `README.md` or the repository root as the publish directory.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   `NEXT_PUBLIC_SITE_URL` in the Netlify site's environment variables. Add the
   optional server-side Adzuna and cron variables only if those features are
   enabled.
3. Apply the database migrations to the production Supabase project and set the
   production Site URL and password-reset redirect URL in Supabase Auth.
4. Deploy the `main` branch and confirm the deployed root opens the ElevateHer
   application. Protected pages require valid Supabase configuration.

GitHub Pages hosts a static landing page from the repository root
(`index.html`); its links open the full application on Netlify. GitHub Pages
cannot run this Next.js app's server-rendered routes, API handlers, or server
actions, so use Netlify for the complete application.

For other Next.js hosts, deploy using that provider's Next.js instructions and
configure the same environment variables. Configure a daily scheduled request
to `/api/cron/opportunities` if you want automatic Adzuna imports.

## Main routes

### Public

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/about`, `/faq`, `/contact` | Public information and support |
| `/join`, `/signin`, `/forgot-password` | Registration, sign-in, and password recovery |
| `/learning-public` | Public course catalogue |
| `/pathways-public` | Public career pathways |
| `/mentorship-public`, `/community-public` | Public programme introductions |
| `/opportunities-public` | Latest public opportunity listings |
| `/portfolio-public`, `/u/[id]` | Portfolio discovery and individual public profiles |

### Signed-in application

| Route | Purpose |
| --- | --- |
| `/onboarding`, `/dashboard` | Learner setup and overview |
| `/learning`, `/pathways` | Courses, learning progress, and selected career roadmap |
| `/mentorship`, `/community` | Member mentorship and community tools |
| `/career-centre` | Documents, interview practice, and application tracker |
| `/portfolio`, `/opportunities` | Project management and opportunity tracking |
| `/achievements`, `/notifications`, `/settings` | Badges, notifications, and account settings |

### Administration

`/admin` and its users, mentors, courses, opportunities, community, and settings
pages require an administrator role.

## Privacy and security

- Supabase Auth manages passwords; the application does not store raw passwords.
- Middleware refreshes Supabase sessions and guards signed-in and admin routes.
- The migrations enable row-level security on application tables and define
  policies for user-owned data, mentorship participants, and administrators.
- Server-side checks complement database policies for protected admin pages and
  operations.
- `SUPABASE_SERVICE_ROLE_KEY`, Adzuna credentials, and `CRON_SECRET` are
  server-only secrets. Never prefix them with `NEXT_PUBLIC_`, commit them, or
  place them in client-side code.
- Interview audio/video is captured with the browser's MediaRecorder API. The
  app does not upload or persist recordings; they remain available only on the
  page until it is left or refreshed. Users can download recordings themselves.
- Camera and microphone recording requires browser permission and a secure
  context. `localhost` is considered secure for local development; deployed
  sites should use HTTPS.

## Project structure

```text
app/
  admin/                 Administrator pages and content-management routes
  api/cron/              Scheduled Adzuna opportunity sync endpoint
  auth/                  Sign-out and password-reset flows
  career-centre/         CVs, cover letters, interview practice, applications
  community/             Member posts, groups, comments, and interactions
  learning/              Courses, lessons, enrolment, quizzes, and progress
  mentorship/             Mentor discovery, requests, sessions, and goals
  opportunities/         Member opportunity discovery and tracking
  pathways/               Member career pathways and selection
  portfolio/               Project studio and profile portfolio
  *-public/                Public module landing/catalogue pages
components/               Shared layouts, navigation, controls, and UI
lib/                      Supabase clients, types, and Adzuna integration
public/                   Static assets
supabase/migrations/      Database schema, policies, grants, and feed changes
middleware.ts              Session refresh and route protection
```

## Development commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run lint` | Run the configured Next.js lint command. |
| `npx tsc --noEmit` | Check TypeScript types without emitting files. |
| `npm run build` | Create a production build. |
| `npm start` | Serve a previously created production build. |

To run the production server locally:

```bash
npm run build
npm start
```

## Troubleshooting

- **Redirected to sign-in with a configuration error:** check
  `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then restart
  the development server after editing `.env.local`.
- **Database tables or seed data are missing:** apply all three SQL migrations
  in order.
- **Admin pages redirect to the dashboard:** confirm the signed-in profile has
  `role = 'admin'`.
- **Adzuna sync reports missing credentials:** configure the two Adzuna
  variables and the server-only Supabase service-role key. Restart the server
  after editing local environment variables.
- **Scheduled sync returns 401:** confirm the request has the exact
  `Authorization: Bearer <CRON_SECRET>` header and that the secret is configured
  in the deployment environment.
- **Interview recording cannot start:** allow camera/microphone access in the
  browser, check that the devices are available, and use localhost or HTTPS.
- **Password-reset links use the wrong host:** set `NEXT_PUBLIC_SITE_URL` and
  configure that URL in Supabase Auth's allowed redirect URLs.

## Current integration status

| Integration | Status |
| --- | --- |
| Supabase database and authentication | Implemented; requires project credentials and migrations. |
| Supabase Storage | Buckets and access policies are created by the initial migration. |
| Adzuna job listings | Optional; requires Adzuna API credentials and migration 0003. |
| Scheduled opportunity imports | Vercel Cron configuration is included; hosting environment variables are required. |
| Verification and password-reset email | Supabase Auth sends the emails; configure Supabase Auth URL and email settings for deployment. |
