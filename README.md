# ElevateHer — Elevating Women. Empowering Futures.

A complete full-stack platform that empowers women to enter, develop and thrive in technology:
technical education, career pathways, mentorship, community, portfolio building, opportunities
and achievements — backed by a real PostgreSQL database (Supabase) with row-level security.

## Tech stack

- **Next.js (App Router)** + React + TypeScript
- **Tailwind CSS** custom design system (pink/purple brand palette, Plus Jakarta Sans + Inter)
- **Supabase** — Postgres, Auth, Storage, Row Level Security
- **Framer Motion / Lucide / date-fns / zod** for polish, icons, dates and validation

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Supabase project** at [supabase.com](https://supabase.com) (free tier works).

3. **Run the database migration.** Open the Supabase SQL Editor and paste the contents of
   [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql),
   then run it. This creates all tables, RLS policies, triggers, storage buckets and seed data
   (career pathways, achievements and starter courses with real lessons).

4. **Configure environment variables**

   ```bash
   copy .env.example .env.local
   ```

   Fill in from Supabase → Project Settings → API:

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...   # optional; only for privileged server operations
   ```

   To import South African jobs for every published career pathway, create
   [Adzuna API credentials](https://developer.adzuna.com/overview) and add these
   server-only variables:

   ```
   ADZUNA_APP_ID=...
   ADZUNA_APP_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...
   CRON_SECRET=...              # a long random secret
   ```

   Apply all SQL migrations, including
   [`supabase/migrations/0003_opportunity_feeds.sql`](supabase/migrations/0003_opportunity_feeds.sql).
   Admins can sync from Admin → Opportunities. A daily Vercel Cron request is
   configured at `/api/cron/opportunities`; for other hosts, schedule an
   authenticated `GET` to that route daily with `Authorization: Bearer
   $CRON_SECRET`. Feed listings not seen for 14 days are unpublished.

5. **Run the app**

   ```bash
   npm run dev
   ```

## Creating the first administrator

Roles are enforced in the database. To bootstrap the first admin (after registering that
account through `/join`), run in the Supabase SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

All later admin management happens in the Admin dashboard (role changes, mentor approvals,
content management) and is protected by both middleware and RLS.

## Architecture

```
app/
  page.tsx                 Public landing page (+ about, faq, contact, public module intros)
  join/ signin/ auth/      Registration, sign in, password recovery/reset, sign-out route
  onboarding/              Multi-step personalised onboarding wizard
  dashboard/               Learner command centre (all stats from the real database)
  learning/                Academy: catalogue, filters, course player, enrolment, progress,
                           challenges, quizzes, certificates
  pathways/                Career pathway discovery + roadmap tracking
  mentorship/              Mentor discovery, requests, sessions, notes, goals
  community/               Groups, posts, comments, reactions, reporting, moderation
  career-centre/           CV builder, cover letters, interview prep, application tracker
  portfolio/               Project studio + public portfolio pages (/u/[id])
  opportunities/           Verified opportunity marketplace + save/track
  achievements/            Badge gallery + certificates
  notifications/ settings/ Account surface
  admin/                   Overview, users & roles, mentor approvals, courses,
                           opportunities, moderation, settings
components/                Design system: shells, buttons, cards, badges, forms
lib/                       Supabase server/browser clients, types, route guards
supabase/migrations/       Full schema + RLS + seed content
middleware.ts              Session refresh + route protection + admin route guard
```

## Security model

- Passwords handled exclusively by Supabase Auth (never stored in the app).
- **Row Level Security on every table** — users can only read/write their own rows;
  mentorship notes support mentor-only visibility; admin operations check `current_role()`
  in policies, not just in the UI.
- `/admin/**` is protected twice: middleware (session + role lookup) and server-side
  `requireRole("admin")` in every admin page/action.
- Role changes are admin-only database policies; users cannot self-promote.
- All forms validated with zod server-side; AI keys and service keys are server-only env vars.

## Honest status of external integrations

| Integration                                | Status                                                                                                                                                                     |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Supabase database/auth/storage             | Fully implemented — needs your project credentials                                                                                                                         |
| Email verification / password reset emails | Handled by Supabase Auth's built-in email flow (configure SMTP templates in Supabase dashboard if you want custom branding).                                               |
| Opportunity integrations (scrapers/feeds)  | Not implemented by design — listings are admin-entered so nothing fabricated is ever displayed. The `source` field records provenance.                                     |

## Scripts

- `npm run dev` — start the dev server
- `npm run build` / `npm start` — production build & serve
- `npm run lint` — lint
