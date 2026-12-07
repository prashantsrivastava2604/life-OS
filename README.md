# LifeOS

LifeOS is a personal development dashboard for tracking growth across custom life areas. The V1.0 foundation includes an overview dashboard, development radar, progress metrics, goal management, activity logging, and activity history. It supports Supabase email authentication and user-scoped data through Row Level Security.

## Technology

- Next.js 16 App Router and React 19
- TypeScript with strict checking
- Tailwind CSS 4 (with a small set of custom dashboard styles)
- SVG radar visualization (Recharts can be adopted when chart interactions or richer chart variants are needed)
- Supabase Auth SSR clients and user-scoped dashboard reads
- Vercel-ready Next.js build; no deployment is configured

## Getting started

Requirements: Node.js compatible with the installed Next.js release and npm.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase environment settings, the dashboard runs in preview mode. With settings present, sign in to see account data. Never commit `.env.local` or server secrets.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |

## Project structure

```text
app/                      Routes, root layout, and global styles
components/layout/        Shared application shell and navigation
components/dashboard/     Focused dashboard panels and metric components
lib/dashboard-data.ts     Typed preview data for the V1 dashboard
lib/types.ts              Shared domain types
lib/supabase/config.ts     Public Supabase environment configuration boundary
supabase/schema.sql        V1 tables, indexes, RLS policies, and starter categories
```

The route composes small presentation components. Dashboard types and data are outside the route, so a future data service can replace the preview fixture without reshaping the UI. Supabase access belongs in a dedicated server/data layer, with browser access limited to public keys and Row Level Security protected tables.

## Product scope

### V1.0

- Personal development dashboard
- Radar chart across editable development categories
- Progress metrics
- Goals
- Activity history
- Lightweight spaced recall prompts for user-entered learning notes

### V1.0 knowledge check-ins

V1 includes a focused recall workflow: users save a topic, a question, and its answer; LifeOS brings each question back on an adaptive interval, asks the user to recall before revealing the answer, and schedules the next review from Again/Hard/Good/Easy feedback. Due knowledge reviews can also trigger a phone push reminder. These records are kept separate from development goals and activity history.

### V2.0: Recall

The standalone Recall module remains planned for V2.0. It can add richer learning sources, decks, imports, and dedicated study experiences without coupling them to development categories.

## Environment variables

See `.env.example`. `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are public project settings. Legacy anon keys are also accepted. Secret keys must remain server-only and must never be exposed to browser code.

## Supabase setup

1. Copy the project's URL and publishable key from the Supabase Connect dialog into `.env.local`.
2. In the Supabase Dashboard, open **SQL Editor**, paste `supabase/schema.sql`, and run it. This creates V1 tables, user-isolated RLS policies, indexes, and starter categories for existing and new users.
3. Run `npm run dev`, open `/login`, and create an account or sign in. If email confirmation is enabled, confirm the link before signing in.

The dashboard uses sample data until a user signs in. After sign-in, it reads that user's categories, goals, and activity entries through RLS. Signed-in users can log activities, create goals, update goal progress, mark goals complete, add development areas, and edit area names, colors, and scores. Goals have an adjustable check-in interval (seven days by default); due check-ins appear when you open LifeOS, and refresh every 15 minutes while the page is open.

If you already ran the schema before goal check-ins were added, run `supabase/migrations/20261207_goal_check_ins.sql` in the SQL Editor to add the reminder columns. Then run `supabase/migrations/20261207_push_notifications.sql`, followed by `supabase/migrations/20261207_knowledge_reviews.sql`. New installations can keep using `supabase/schema.sql`.

### Phone push reminders

LifeOS can send OS-level web push reminders to devices that opt in. The app must be served over HTTPS. Android browsers support web push; on iPhone/iPad, install LifeOS using **Add to Home Screen**, open the installed app, then enable reminders (iOS/iPadOS 16.4 or later). A browser permission prompt alone is not enough on iPhone.

1. Generate a VAPID key pair with `npx web-push generate-vapid-keys`.
2. Set `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` in your local environment and in the Vercel project's server environment. Never expose the private key in a `NEXT_PUBLIC_` variable.
3. Set a long random `CRON_SECRET` in the Vercel environment. Vercel Cron calls `/api/push/send-due` daily at 09:00 India Standard Time. Hobby plan schedules are daily with up to about an hour of timing variation; more frequent schedules require a plan that supports them.
4. Deploy the app, sign in on your phone, and tap **Enable phone reminders**. Each device is stored separately and can be turned off from that device.

The sender checks due goals and knowledge reviews and sends at most one push per device for each due time. The separate V2 Recall module remains a later addition.

## Security and deployment

Environment files are ignored by Git; only `.env.example` is intentionally tracked. The app has Supabase client code and local project settings, but the database schema must still be applied in the Supabase dashboard. The project can be deployed to Vercel after adding environment variables in the deployment project. GitHub and Vercel have not been connected or verified.

Before production, verify the Vercel deployment, add password recovery and completed-goal history, and validate push delivery on a real Android device and an installed iPhone web app. GitHub and Vercel have not been connected or verified.
