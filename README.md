# Dental Lab Management System

A responsive dashboard for tracking dental lab cases from receipt to completion.

Built with Next.js (App Router), TypeScript, Tailwind CSS and Supabase PostgreSQL.
The UI runs on sample data out of the box. No credentials are needed.

## Run it

Requires Node.js 18.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other commands:

```bash
npm run build       # production build
npm run start       # serve the production build
npm run typecheck   # TypeScript check
```

## What it does

- Dashboard with total, pending and completed case counts
- Add New Case form: clinic name, doctor name, patient name, case type (PFM, Zirconia, CD, RPD) and units count
- Received date and time are saved automatically when a case is created
- Status is Pending or Completed. The completed date and time are saved automatically when a case becomes Completed, and cleared if it is set back to Pending
- Search by doctor name: matching doctors' cases move to the top and the match is highlighted. Other cases stay listed below
- Status filter (All, Pending, Completed)
- Table on large screens, cards on phones and tablets
- Tooth chart on Add and Edit: selections are saved as `section,tooth` in `selected_teeth` and set the units count
- Edit any case, or mark a pending case complete in one click

In sample mode, changes live in memory and reset when the page reloads.

## Project structure

```
src/
  app/                  layout, page, global styles
  components/           Dashboard, CaseTable, CaseFormModal, StatCard, StatusBadge, icons
  lib/
    cases-service.ts    the only file the UI uses for data (sample or Supabase)
    supabase.ts         lazy Supabase client, off unless enabled
    sample-data.ts      sample cases
    search.ts           doctor-match ordering
    format.ts           date formatting
  types/case.ts         shared types and case type labels
supabase/schema.sql     table, indexes, completed_at trigger, row level security
```

## Connecting Supabase later

1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. Copy `.env.example` to `.env.local` and fill in:

   ```
   NEXT_PUBLIC_USE_SUPABASE=true
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. Restart `npm run dev`. The footer note changes to "Connected to Supabase."

Notes:

- `received_at` and `completed_at` are set by the database (default and trigger), so they stay correct whichever client writes the data.
- The schema enables Row Level Security with no policies, because there is no login yet. Until you add authentication, the anon key cannot read or write. To try the connection before login, add a temporary policy and remove it afterwards:

  ```sql
  create policy "Temporary open access" on public.dental_cases
    for all to anon using (true) with check (true);
  ```

  Do not leave this policy in place on real data.
- Login is intentionally not implemented. When you add it, replace the temporary policy with one for the `authenticated` role (an example is in `schema.sql`).
