# ONEBLOCK — BPSU BSCE 1A

Official digital platform for **Bataan Peninsula State University (Main Campus) — BS Civil Engineering Block 1A**.

> *"One Identity. One Community. One Standard."*

## Local Development

1. Copy `.env.example` to `.env.local` (never commit `.env.local`).
2. Generate strong admin secrets locally:
   ```bash
   node scripts/hash-password.mjs
   ```
3. Run the development server:
   ```bash
   npm run dev -- -p 3001
   ```

## Supabase Setup

Run these SQL scripts in order inside **Supabase Dashboard → SQL Editor**:
1. `supabase/migrations/0001_initial_schema.sql` — tables & Row Level Security (RLS)
2. `supabase/migrations/0002_storage_policies.sql` — storage buckets & policies
3. `supabase/seed.sql` — initial site settings, welcome notice, BSCE 1A officers, subjects, and library entries
4. `supabase/verify_rls.sql` — verify RLS protection

Then check connectivity with:
```bash
npm run check:supabase
```

## Verification Scripts

```bash
npm test
npm run lint
npm run typecheck
npm run build
```
