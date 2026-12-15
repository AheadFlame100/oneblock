# ANTIGRAVITY_RULES.md — ONEBLOCK (BPSU BSCE 1A)

Governance, security, and engineering rules derived from `ONEBLOCK_MASTER_BLUEPRINT.md` and project workflow requirements.

## 1. Workflow & Code Discipline
- Inspect existing code before editing; never overwrite working code without reading it first.
- Consult `node_modules/next/dist/docs/` (per `AGENTS.md`) before using Next.js APIs that may differ across versions.
- Keep dependencies minimal, stable, and maintained. Do not install packages for features achievable with existing tools.
- Maintain a single styling approach (Tailwind CSS) and avoid mixing incompatible CSS systems.
- Never claim a feature, build, lint, or test passed unless verified after the final edit.
- Record completed milestones, verification results, and known limitations in `ONEBLOCK_PROGRESS.md`.

## 2. Brand, Identity & Content Integrity
- Identity: **ONEBLOCK** — *"One Identity. One Community. One Standard."* (Bataan Peninsula State University, Main Campus — BSCE 1A).
- Palette: Midnight Navy (`#101D35`), Academic Gold (`#D7B978`), Ivory (`#F5F3EE`), Slate (`#526174`).
- Use only the approved circular ONEBLOCK logo asset supplied by the owner. Never recreate, fake, or replace it without approval.
- Visual direction: architectural, modern, editorial, professional, prestigious, community-centered. Avoid generic AI templates, excessive gradients, oversized pill navs, and unnecessary animations.
- Support English (default) and Filipino interface localization, Light Mode (default) and Dark Mode, responsive mobile/tablet/desktop layouts, and accessibility (WCAG contrast, keyboard navigation, visible focus, semantic HTML, alt text, reduced-motion support).
- People & Privacy: Public individual profiles are for official class officers only. Never publish regular classmate profiles, private student records, grades, or unconsented identifiable images.
- Online Library & Media: Feature Civil Engineering first. Never upload or distribute copyrighted full books without permission; clearly distinguish free full access from preview-only links to lawful sources.

## 3. Initial Release Exclusions (Do Not Build Unless Approved)
- Committee management
- Events calendar
- Public student content-submission portal
- Full public student directory or non-officer student profiles
- Embedded social media feeds (links only)
- Email password recovery
- Custom paid domain setup
- Advanced analytics beyond basic counts

## 4. Security & Privacy Requirements
- **Secrets management**: Never place plaintext passwords, password hashes, `SUPABASE_SERVICE_ROLE_KEY`, session secrets, API keys, or `.env.local` values in source code, client bundles, Git, logs, screenshots, or documentation. Previously shared chat passwords must never be used.
- **Database & Storage (Supabase)**:
  - Enable Row Level Security (RLS) on every exposed table.
  - Public visitors receive read-only access strictly to published, non-sensitive tables/rows.
  - Separate public content from private feedback, feedback replies, admin sessions, login attempts, activity logs, and backup metadata.
  - Keep storage buckets private by default; allow public reads only on intentionally approved public assets.
  - Validate upload file type, size, and content; generate safe storage names; block executable uploads.
- **Admin Authentication & Sessions**:
  - Discreet admin shortcut (not in primary nav), protected by a separate shared-password login screen.
  - Enforce server-side authorization on all admin routes, server actions, and mutations.
  - Use short-lived, independent per-device sessions stored in `HttpOnly`, `Secure` (production), `SameSite` cookies — never `localStorage` tokens.
  - Enforce server-side lockout after 5 consecutive failed login attempts for 15 minutes (protected against trivial bypass / IP-only reliance).
  - Support explicit per-device logout, session listing/revocation, and password change (requiring current password, new password, confirmation, and revoking other active sessions).
  - Log admin/security events (type, timestamp, target/outcome, labeled as shared admin session/device) without logging secrets, tokens, or sensitive feedback payloads.
- **Application Hardening**:
  - Prevent XSS (safe rendering, sanitize any allowed rich text), CSRF (for cookie-authenticated mutations), and spam (validate and rate-limit public feedback; no arbitrary public file uploads).
  - Configure security headers and a restrictive Content Security Policy (CSP).
  - Never fake backup status, automated PITR, or email delivery; report real status only when configured and verified.
