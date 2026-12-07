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

### V2.0: Recall

Recall is a separate knowledge retention and spaced repetition module planned for V2.0. It is intentionally not implemented in V1.0. Keep it as an independent feature area when introduced, with its own routes, components, and data model rather than coupling it to development categories.

## Environment variables

See `.env.example`. `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are public project settings. Legacy anon keys are also accepted. Secret keys must remain server-only and must never be exposed to browser code.

## Supabase setup

1. Copy the project's URL and publishable key from the Supabase Connect dialog into `.env.local`.
2. In the Supabase Dashboard, open **SQL Editor**, paste `supabase/schema.sql`, and run it. This creates V1 tables, user-isolated RLS policies, indexes, and starter categories for existing and new users.
3. Run `npm run dev`, open `/login`, and create an account or sign in. If email confirmation is enabled, confirm the link before signing in.

The dashboard uses sample data until a user signs in. After sign-in, it reads that user's categories, goals, and activity entries through RLS. Signed-in users can log activities, create goals, update goal progress, mark goals complete, add development areas, and edit area names, colors, and scores. Goals have an adjustable check-in interval (seven days by default); due check-ins appear when you open LifeOS, and refresh every 15 minutes while the page is open.

If you already ran the schema before goal check-ins were added, run `supabase/migrations/20261207_goal_check_ins.sql` in the SQL Editor to add the reminder columns. New installations can keep using `supabase/schema.sql`.

## Security and deployment

Environment files are ignored by Git; only `.env.example` is intentionally tracked. The app has Supabase client code and local project settings, but the database schema must still be applied in the Supabase dashboard. The project can be deployed to Vercel after adding environment variables in the deployment project. GitHub and Vercel have not been connected or verified.

Before production, add password recovery and completed-goal history, refine empty and loading states, and decide whether to add email or push delivery for reminders when LifeOS is closed.
