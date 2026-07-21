# StudySync

Connects students with compatible study partners and study groups. Next.js (App Router) + TypeScript + Supabase (Postgres, Auth, Storage, Realtime) + Tailwind CSS.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a [Supabase](https://supabase.com) project (this cannot be provisioned automatically — you need your own project).

3. Copy `.env.local.example` to `.env.local` and fill in your project's credentials (Project Settings → API in the Supabase dashboard):

   ```bash
   cp .env.local.example .env.local
   ```

   | Variable | Where to find it |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` API key |
   | `SUPABASE_SERVICE_ROLE_KEY` | `service_role` key — **server-only, never expose to the client** |

4. Apply the database schema: run the SQL files in `supabase/migrations/` (in order) via the Supabase SQL editor, or with the Supabase CLI:

   ```bash
   supabase db push
   ```

5. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev        # start dev server
npm run build       # production build
npm run start        # run production build
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
```

## Notes

- Requires Node.js 20.9+ (Next.js 16 minimum). `@supabase/supabase-js` declares Node 22+ in `engines`; it currently runs fine on Node 20 LTS, but upgrade if you hit runtime issues.
