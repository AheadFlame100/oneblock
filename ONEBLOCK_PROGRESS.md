# ONEBLOCK_PROGRESS.md

Progress and verification log for **ONEBLOCK — BPSU BSCE 1A**.

---

## Phase 0: Initial Repository Inspection & Baseline Setup
**Date:** 2026-12-15  
**Status:** Completed

- Inspected empty workspace, initialized Git (`main`, 0 commits), copied `ONEBLOCK_MASTER_BLUEPRINT.md` verbatim, created `ANTIGRAVITY_RULES.md`, `.gitignore`, `.env.example`, and scaffolded Next.js `16.5.1` + React `19.3.1` + TypeScript `^5` + Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`).

---

## Phases A–G: Full ONEBLOCK Website & Security Architecture
**Date:** 2026-12-15  
**Status:** Locally Implemented & Verified (awaiting external Supabase/Vercel/GitHub setup & official assets)

### Implemented Modules
- **Phase A — Design System, Global Layout, i18n, Theme & Accessibility**:
  - Architectural brand palette (`#101D35` Midnight Navy, `#D7B978` Academic Gold, `#F5F3EE` Ivory, `#526174` Slate) in `src/app/globals.css` and `src/lib/brand.ts`.
  - Server-cookie-backed `PreferencesProvider` (`src/components/providers/PreferencesProvider.tsx`) with English (`en`, default) and Filipino (`fil`) translations (`src/lib/i18n.ts`), Light (default) / Dark mode persistence, font scaling (`sm`/`md`/`lg`), and reduced-motion toggle (`prefers-reduced-motion` + user switch).
  - Responsive `SiteHeader` (grouped primary/community nav + mobile drawer), `SiteFooter` (BPSU identity, quick links, contact/social links, back-to-top, and discreet lower-right Admin Portal shortcut), `LogoMark` (non-fabricated circular slot expecting `public/images/oneblock-logo.png`), and `BrandLoader` (`src/app/loading.tsx`).
- **Phase B & E — Public Pages & Interactive Features**:
  - `/` (`HomeView`), `/about` (`AboutView`), `/people` (`PeopleView` — official officers only with privacy banner), `/academics` (`AcademicsView` — subject directory, resources, project showcase toggle), `/achievements` (`AchievementsView`), `/events` (`EventsView` — no calendar per exclusion list), `/gallery` (`GalleryView` — lazy-loaded + lightbox), `/contact` (`ContactView` — social links only + private feedback form with honeypot).
  - `/library` (`LibraryView`): Civil Engineering prioritized first, all 8 categories, 3 curated collections, search + filters (category, availability, format), clear distinction between **Free Full Access** and **Preview Only**, permitted preview & lawful external source links.
  - `/notice-wall` (`NoticeWallView`): Interactive corkboard bulletin board with paper themes, pins, restrained rotation (disabled in reduced motion), category tabs, expiry filtering, and accessible modal expansion.
  - Global Search (`SearchModal` + `/api/search`) grouped across notices, officers, achievements, events, academic resources, and library books.
- **Phase C — Supabase Database, RLS & Storage**:
  - Added `src/lib/supabase/client.ts`, `src/lib/data/supabase-mappers.ts`, `src/lib/data/repository.ts`, and local preview fallback (`src/lib/data/local-store.ts`, `src/lib/data/seed-placeholders.ts`).
  - Added `supabase/migrations/0001_initial_schema.sql` (all approved entities with RLS enabled on every table; public read-only for published non-expired rows only; zero public policies on feedback/admin/security tables; committee & calendar tables omitted), `supabase/migrations/0002_storage_policies.sql`, and `supabase/verify_rls.sql`.
- **Phase D & F — Admin Portal, Auth, Security, Headers & Backups**:
  - Added `/admin/login` (`AdminLoginForm`) and `/admin` (`AdminDashboard` + `AdminSectionPanels`) covering all 12 sections: Overview, Announcements / Notice Wall, Officers, Achievements, Events & Gallery, Academics, Online Library, Feedback, Website Settings, Activity History, Backup & Recovery, and Security / Sessions.
  - Added server-side `scrypt` password hashing (`src/lib/security/crypto.ts`, `scripts/hash-password.mjs`), independent per-device HMAC-signed `HttpOnly` sessions with 4h max lifetime & 30m inactivity timeout (`src/lib/security/admin-auth.ts`), 5-attempt / 15-minute server-side lockout resistant to `X-Forwarded-For` IP rotation, CSRF verification (`src/lib/security/csrf.ts`), magic-byte upload validation (`src/lib/security/uploads.ts`), manual JSON export (`/api/admin/backup/export`), and Next.js 16 `src/proxy.ts` + `next.config.ts` security headers & nonce-based CSP.

### Verification Results Executed (2026-12-15)
- `npm test` (`node --import ./scripts/node-ts-register.mjs --test tests/*.test.ts`) — **Passed (6/6 tests)**:
  - Salted `scrypt` password hashing & verification
  - HMAC signed token verification & tamper detection
  - URL & text sanitization (rejecting `javascript:`, `data:`, `//` protocol-relative bypasses)
  - Magic-byte upload validation (blocking spoofed SVG/HTML payloads and enforcing PDF vs image separation)
  - Admin auth fail-closed behavior (`503`), 5-attempt / 15-min lockout against IP rotation, independent per-device sessions, inactivity & absolute expiry, single-session logout, and password rotation revoking other sessions
  - Public data isolation (excluding drafts & expired notices from public views/search) and feedback rate limiting
- `npm run lint` (`eslint`) — **Passed** (0 errors, 0 warnings).
- `npm run typecheck` (`next typegen && tsc --noEmit`) — **Passed** (0 errors).
- `npm run build` (`next build` with Turbopack) — **Passed** (all 29 app/API/metadata routes built cleanly).
- **Live browser QA check (`browser` subagent)**: **Not completed** due to external quota exhaustion (`RESOURCE_EXHAUSTED` / 429 on the `flash` model) and initial `ERR_CONNECTION_REFUSED` on `http://localhost:3001`.

### Remaining External Prerequisites & Security Limitations
- **Approved circular ONEBLOCK logo integrated**: Installed verbatim at `public/images/oneblock-logo.jpg` and active across header, hero dossier, footer, branded loader, favicon metadata, and Admin Portal (`LogoMark` via `hasApprovedLogoAsset()`).
- **Official BSCE 1A officer photos integrated (`MEET.zip`)**: Added the 7 officer portrait assets into `public/images/officers/` and populated all 7 official BSCE 1A officers (`Emmanuel James C. Dela Cruz` — Mayor, `Daniel Louie Izon` — Vice Mayor, `Mary Rose De Leon` — Secretary, `Abiniev B. Diana` — Treasurer, `Rise Avelino` — Auditor, `Gian Carlo Magtanong` — PIO, `Crystal Bilugan` — Officer). Removed empty photo placeholders and extra Notice Wall sample announcements, leaving only the website introduction notice on Notice Wall and a clean empty state on Gallery until approved photos are uploaded.
- **Visual craft upgrades (Notice Wall & Officers Frames)**:
  - Generated natural corkboard texture (`public/images/textures/cork-board.jpg`) and upgraded `NoticeWallView.tsx` + `globals.css` with a walnut/brass-framed corkboard, ruled paper lines, top adhesive strips, 3D pushpins / frosted masking tape, and curled-corner paper shadows (with Dark Mode and reduced-motion support).
  - Upgraded `PeopleView.tsx` with brushed brass + Midnight Navy museum frames, compact above-the-fold 3-tier hierarchy cards, diamond connectors, and click-to-expand officer bio/responsibilities modal.
  - Added floating 3D hardcover book previews (`Book3D.tsx` + 3D CSS perspective/spine/page-edge depth in `globals.css`) across `LibraryView.tsx` cards, the book detail modal, and `HomeView.tsx` highlights (with `reducedMotion` support).
  - Added dynamic 1200×630 Open Graph & Twitter card image generation (`src/app/opengraph-image.tsx`, `src/app/twitter-image.tsx`) embedding the approved circular ONEBLOCK logo, plus `metadataBase` and route-specific `openGraph`/`twitter` metadata across all public routes (`src/lib/seo.ts`, `src/app/layout.tsx`).
- **Live Vercel production deployment verified (2026-12-15)**:
  - Configured Vercel project `oneblock` (`prj_pEfcJ7Ym1OWeaclyjoLrEV4uhfbP`) environment variables (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, plus encrypted `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`).
  - Redeployed production (`dpl_HujTazgZ8Rv9StyhvWjMyGLb1FWP` → `READY`) at `https://oneblock-six.vercel.app`.
  - Verified live production responses: `/api/health` (`200`, `supabaseConfigured: true`, `adminAuthConfigured: true`), `/admin/login` (`200`, unconfigured banner absent, login ready), and `/people` (`200`, serving live Supabase officer hierarchy without preview fallback).
- **Live Supabase database, RLS & storage verified (2026-12-15)**:
  - Executed `supabase/ALL_IN_ONE_SETUP.sql` in Supabase Dashboard SQL Editor (`Success`).
  - `npm run check:supabase` verified live connection (`noticesCount: 1`, `officersCount: 7`, `libraryBooksCount: 9`).
  - Live RLS probe via `anon` key confirmed: published content readable (`1` notice, `7` officers, `9` books), private tables (`feedback`, `admin_sessions`, `admin_credentials`) returned `0` rows, and unauthenticated `anon` insert into `notice_posts` was rejected (`new row violates row-level security policy for table "notice_posts"`).
  - Storage buckets verified: `oneblock-public-media` (`public: true`) and `oneblock-private-assets` (`public: false`).
  - Fixed Next.js `@next/env` (`dotenv-expand`) `$` expansion issue by switching `scrypt` password hashes to `scrypt:<salt>:<hash>` (keeping backward compatibility for `scrypt$`) across `crypto.ts`, `admin-auth.ts`, `scripts/hash-password.mjs`, and local `.env.local`.
  - Updated `src/app/loading.tsx` + `BrandLoader.tsx` to render the approved circular ONEBLOCK logo in the loading animation, and redesigned `PeopleView.tsx` into a hierarchical 3-tier layout (solo Mayor on top, Vice Mayor & Secretary below, Treasurer/Auditor/PIO/Officer below) with architectural double-bevel gold/navy frames.
- **Supabase not yet connected**: Create a Supabase project, run `supabase/migrations/0001_initial_schema.sql` and `0002_storage_policies.sql`, verify RLS with `supabase/verify_rls.sql`, and configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` / Vercel. Until connected, the app runs in `local-preview` mode using `.oneblock-local/store.json`.
- **Admin secrets not yet set in `.env.local`**: Run `node scripts/hash-password.mjs` to generate `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` (login intentionally fails closed with `503` until set).
- **Email provider not configured**: Admin feedback replies save internally and explicitly report that no email was sent until an actual outbound email provider integration is configured.
- **Automated backups not verified**: Scheduled backups / Supabase PITR are marked inactive/unverified until configured and tested on the actual Supabase plan; only manual JSON database export is currently active, and Storage media requires separate backup.
- **Browser UI visual & Supabase live RLS tests**: Must be executed once the dev server is restarted (`npm run dev -- -p 3001`) and Supabase credentials are supplied.
