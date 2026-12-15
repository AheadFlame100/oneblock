-- ONEBLOCK — BPSU BSCE 1A Initial Database Schema & Row Level Security
-- Review carefully before applying to Supabase.
-- Note: Committee-management and events-calendar tables are intentionally omitted per blueprint exclusions.

create extension if not exists "pgcrypto";

-- 1. Site Settings (publicly readable non-sensitive config; admin-only writes via service role)
create table if not exists public.site_settings (
  id text primary key default 'default',
  site_title text not null default 'ONEBLOCK',
  tagline text not null,
  tagline_fil text not null,
  institution_name text not null,
  program_section text not null,
  about_story text not null,
  about_story_fil text not null,
  mission text not null,
  mission_fil text not null,
  vision text not null,
  vision_fil text not null,
  core_values jsonb not null default '[]'::jsonb,
  contact_email text not null default '',
  contact_office text not null default '',
  social_links jsonb not null default '[]'::jsonb,
  enable_project_showcase boolean not null default true,
  updated_at timestamptz not null default now()
);

-- 2. Announcements / Notice Wall
create table if not exists public.notice_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_fil text,
  body text not null,
  body_fil text,
  category text not null check (category in ('announcement', 'reminder', 'event', 'deadline')),
  color_theme text not null default 'ivory' check (color_theme in ('ivory', 'gold', 'sage', 'sky', 'terracotta')),
  pinned boolean not null default false,
  language_version text not null default 'both' check (language_version in ('en', 'fil', 'both')),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz not null default now(),
  expires_at timestamptz,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Official Class Officers Only
create table if not exists public.officers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null,
  position_fil text,
  bio text not null,
  bio_fil text,
  responsibilities jsonb not null default '[]'::jsonb,
  term text,
  portrait_url text,
  portrait_alt text,
  display_order integer not null default 10,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_fil text,
  summary text not null,
  summary_fil text,
  category text not null check (category in ('award', 'competition', 'certification', 'recognition')),
  recipient_scope text not null default 'BSCE 1A',
  awarded_date text,
  supporting_context text,
  image_url text,
  image_alt text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Events & Activities (no calendar module)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_fil text,
  description text not null,
  description_fil text,
  event_date_label text,
  location text,
  cover_image_url text,
  cover_image_alt text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Gallery
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  category text not null check (category in ('class', 'academic', 'event', 'campus')),
  image_url text,
  alt_text text not null,
  consent_verified boolean not null default false,
  captured_date_label text,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Academics: Subjects & Resources
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  title text not null,
  title_fil text,
  semester text not null,
  units integer,
  description text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid references public.subjects(id) on delete set null,
  subject_code text,
  title text not null,
  description text not null,
  resource_type text not null check (resource_type in ('syllabus', 'notes', 'problem_set', 'reference', 'project_showcase')),
  external_url text,
  file_url text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Online Library
create table if not exists public.library_books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  author text not null,
  subject text not null,
  category text not null check (category in (
    'Civil Engineering',
    'Engineering Mathematics',
    'Physics',
    'Chemistry',
    'Architecture & Design',
    'Computer & Technology',
    'General Education',
    'Literature & References'
  )),
  description text not null,
  availability text not null check (availability in ('free_full_access', 'preview_only')),
  format text not null check (format in ('pdf', 'epub', 'web', 'reference')),
  cover_url text,
  cover_alt text,
  preview_embed_url text,
  preview_notes text,
  source_url text not null,
  source_label text not null,
  license_notes text not null,
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.library_collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  title_fil text,
  description text not null,
  description_fil text,
  display_order integer not null default 1,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.collection_books (
  collection_id uuid not null references public.library_collections(id) on delete cascade,
  book_id uuid not null references public.library_books(id) on delete cascade,
  primary key (collection_id, book_id)
);

-- 9. Private Feedback & Replies (NO public SELECT access)
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  sender_name text,
  sender_email text,
  category text not null check (category in ('suggestion', 'correction_report', 'general_feedback', 'feature_request')),
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.feedback_replies (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedback(id) on delete cascade,
  message text not null,
  sent_via_email boolean not null default false,
  email_recipient_redacted text,
  delivery_note text not null,
  created_at timestamptz not null default now()
);

-- 10. Private Admin Security, Audit, Backups & Rate Limiting (NO public access)
create table if not exists public.admin_credentials (
  id text primary key,
  password_hash text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_sessions (
  id uuid primary key,
  token_hash text not null,
  device_label text not null,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists public.admin_login_attempts (
  key text primary key,
  consecutive_failures integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  actor_label text not null,
  target_type text not null,
  target_id text,
  outcome text not null check (outcome in ('success', 'denied', 'error')),
  summary text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.backup_records (
  id uuid primary key default gen_random_uuid(),
  backup_type text not null,
  status text not null check (status in ('completed', 'failed')),
  record_count integer not null default 0,
  notes text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.rate_limit_buckets (
  key text primary key,
  count integer not null default 0,
  window_start timestamptz not null default now()
);

-- Enable Row Level Security on EVERY table
alter table public.site_settings enable row level security;
alter table public.notice_posts enable row level security;
alter table public.officers enable row level security;
alter table public.achievements enable row level security;
alter table public.events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.subjects enable row level security;
alter table public.resources enable row level security;
alter table public.library_books enable row level security;
alter table public.library_collections enable row level security;
alter table public.collection_books enable row level security;
alter table public.feedback enable row level security;
alter table public.feedback_replies enable row level security;
alter table public.admin_credentials enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.admin_login_attempts enable row level security;
alter table public.admin_activity_logs enable row level security;
alter table public.backup_records enable row level security;
alter table public.rate_limit_buckets enable row level security;

-- Public Read-Only Policies (Published, non-sensitive content ONLY)
drop policy if exists "public_read_site_settings" on public.site_settings;
create policy "public_read_site_settings"
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists "public_read_published_notices" on public.notice_posts;
create policy "public_read_published_notices"
  on public.notice_posts for select to anon, authenticated
  using (status = 'published' and (expires_at is null or expires_at > now()));

drop policy if exists "public_read_published_officers" on public.officers;
create policy "public_read_published_officers"
  on public.officers for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_published_achievements" on public.achievements;
create policy "public_read_published_achievements"
  on public.achievements for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_published_events" on public.events;
create policy "public_read_published_events"
  on public.events for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_published_gallery" on public.gallery_items;
create policy "public_read_published_gallery"
  on public.gallery_items for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_published_subjects" on public.subjects;
create policy "public_read_published_subjects"
  on public.subjects for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_published_resources" on public.resources;
create policy "public_read_published_resources"
  on public.resources for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_published_books" on public.library_books;
create policy "public_read_published_books"
  on public.library_books for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_published_collections" on public.library_collections;
create policy "public_read_published_collections"
  on public.library_collections for select to anon, authenticated
  using (status = 'published');

drop policy if exists "public_read_collection_books" on public.collection_books;
create policy "public_read_collection_books"
  on public.collection_books for select to anon, authenticated
  using (
    exists (
      select 1 from public.library_collections c
      where c.id = collection_id and c.status = 'published'
    )
    and exists (
      select 1 from public.library_books b
      where b.id = book_id and b.status = 'published'
    )
  );

-- Note: feedback, feedback_replies, admin_credentials, admin_sessions,
-- admin_login_attempts, admin_activity_logs, backup_records, and rate_limit_buckets
-- intentionally have NO anon/authenticated policies. All access is server-side only via service role.


-- ==========================================================
-- PART 2: STORAGE BUCKETS & POLICIES
-- ==========================================================

-- ONEBLOCK Storage Buckets & Access Policies
-- Buckets are private by default; only oneblock-public-media permits public reads for approved assets.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'oneblock-public-media',
    'oneblock-public-media',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'oneblock-private-assets',
    'oneblock-private-assets',
    false,
    10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access ONLY for intentionally approved public media bucket.
-- All uploads/deletes happen server-side via Next.js API routes using service-role credentials.
drop policy if exists "public_read_approved_media" on storage.objects;
create policy "public_read_approved_media"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'oneblock-public-media');


-- ==========================================================
-- PART 3: INITIAL SEED DATA
-- ==========================================================

-- ONEBLOCK — BPSU BSCE 1A Initial Seed Data for Supabase
-- Run this in Supabase SQL Editor AFTER 0001_initial_schema.sql and 0002_storage_policies.sql.

insert into public.site_settings (
  id, site_title, tagline, tagline_fil, institution_name, program_section,
  about_story, about_story_fil, mission, mission_fil, vision, vision_fil,
  core_values, contact_email, contact_office, social_links, enable_project_showcase
) values (
  'default',
  'ONEBLOCK',
  'One Identity. One Community. One Standard.',
  'Isang Pagkakakilanlan. Isang Komunidad. Isang Pamantayan.',
  'Bataan Peninsula State University — Main Campus',
  'Bachelor of Science in Civil Engineering (BSCE) 1A',
  '[Placeholder — Pending Official Block Narrative] ONEBLOCK represents Bachelor of Science in Civil Engineering Block 1A at Bataan Peninsula State University — Main Campus. This space is reserved for our official block history, founding milestones, and shared standards once approved by class officers.',
  '[Halimbawa — Nakabinbin ang Opisyal na Kuwento] Kinakatawan ng ONEBLOCK ang Bachelor of Science in Civil Engineering Block 1A sa Bataan Peninsula State University — Main Campus. Nakalaan ang bahaging ito para sa opisyal na kasaysayan at pamantayan ng klase.',
  '[Placeholder] Cultivate academic excellence, disciplined collaboration, and engineering integrity among BSCE 1A students at BPSU Main Campus.',
  '[Halimbawa] Linangin ang kahusayang pang-akademiko, disiplinadong pagtutulungan, at integridad sa inhinyeriya sa hanay ng BSCE 1A sa BPSU Main Campus.',
  '[Placeholder] Stand as a unified, principled, and service-driven engineering block grounded in accountability and technical competence.',
  '[Halimbawa] Tumindig bilang nagkakaisa, may prinsipyong, at handang maglingkod na block sa inhinyeriya na nakaugat sa pananagutan at husay.',
  '["One Identity — Shared representation and mutual respect", "One Community — Peer support and collaborative learning", "One Standard — Academic honesty, precision, and accountability"]'::jsonb,
  'pending-official-email@example.edu.ph',
  'BPSU Main Campus — College of Engineering and Architecture (BSCE 1A)',
  '[{"label": "Official Page (Pending Link)", "url": "https://example.com"}]'::jsonb,
  true
) on conflict (id) do nothing;

-- Website introduction notice on Notice Wall
insert into public.notice_posts (
  id, title, title_fil, body, body_fil, category, color_theme, pinned, language_version, status, is_placeholder
) values (
  '10000000-0000-4000-8000-000000000001',
  'Welcome to ONEBLOCK — BPSU BSCE 1A',
  'Maligayang Pagdating sa ONEBLOCK — BPSU BSCE 1A',
  'Welcome to the official digital hub of Bachelor of Science in Civil Engineering Block 1A at Bataan Peninsula State University — Main Campus. Explore verified block announcements, class officer stewardship, academic references, and our Civil Engineering-first Online Library.',
  'Maligayang pagdating sa opisyal na digital hub ng Bachelor of Science in Civil Engineering Block 1A sa Bataan Peninsula State University — Main Campus. Dito matatagpuan ang mga beripikadong anunsyo, opisyal ng klase, sangguniang pang-akademiko, at Online na Aklatan.',
  'announcement', 'gold', true, 'both', 'published', false
) on conflict (id) do nothing;

-- Official BSCE 1A Officers
insert into public.officers (
  id, full_name, position, position_fil, bio, bio_fil, responsibilities, term, portrait_url, portrait_alt, display_order, status, is_placeholder
) values
  ('20000000-0000-4000-8000-000000000001', 'Emmanuel James C. Dela Cruz', 'Mayor', 'Alkalde ng Block (Mayor)', 'Official BSCE 1A Mayor. Full officer bio and term statement can be updated in the Admin Portal.', 'Opisyal na Mayor ng BSCE 1A. Maaaring i-update ang buong talambuhay sa Admin Portal.', '["Lead block coordination with BPSU Main Campus and Civil Engineering faculty", "Preside over BSCE 1A meetings and official class representation"]'::jsonb, 'BSCE 1A', '/images/officers/mayor-emmanuel-james-dela-cruz.png', 'BSCE 1A Mayor Emmanuel James C. Dela Cruz official graphic', 1, 'published', false),
  ('20000000-0000-4000-8000-000000000002', 'Daniel Louie Izon', 'Vice Mayor', 'Bise Alkalde ng Block (Vice Mayor)', 'Official BSCE 1A Vice Mayor. Full officer bio can be updated in the Admin Portal.', 'Opisyal na Vice Mayor ng BSCE 1A. Maaaring i-update ang buong talambuhay sa Admin Portal.', '["Support the Block Mayor in internal coordination and academic initiatives", "Oversee block activities and classmate engagement"]'::jsonb, 'BSCE 1A', '/images/officers/vice-mayor-daniel-louie-izon.png', 'BSCE 1A Vice Mayor Daniel Louie Izon official graphic', 2, 'published', false),
  ('20000000-0000-4000-8000-000000000003', 'Mary Rose De Leon', 'Secretary', 'Kalihim (Secretary)', 'Official BSCE 1A Secretary. Full officer bio can be updated in the Admin Portal.', 'Opisyal na Secretary ng BSCE 1A. Maaaring i-update ang buong talambuhay sa Admin Portal.', '["Maintain official block records, minutes, and class announcements", "Coordinate Notice Wall postings and class reminders"]'::jsonb, 'BSCE 1A', '/images/officers/secretary-mary-rose-de-leon.png', 'BSCE 1A Secretary Mary Rose De Leon official graphic', 3, 'published', false),
  ('20000000-0000-4000-8000-000000000004', 'Abiniev B. Diana', 'Treasurer', 'Ingat-Yaman (Treasurer)', 'Official BSCE 1A Treasurer. Full officer bio can be updated in the Admin Portal.', 'Opisyal na Treasurer ng BSCE 1A. Maaaring i-update ang buong talambuhay sa Admin Portal.', '["Manage approved block collections and transparent financial records", "Coordinate budget reporting with the Auditor and Block Mayor"]'::jsonb, 'BSCE 1A', '/images/officers/treasurer-abiniev-diana.png', 'BSCE 1A Treasurer Abiniev B. Diana official graphic', 4, 'published', false),
  ('20000000-0000-4000-8000-000000000005', 'Rise Avelino', 'Auditor', 'Tagasuri (Auditor)', 'Official BSCE 1A Auditor. Full officer bio can be updated in the Admin Portal.', 'Opisyal na Auditor ng BSCE 1A. Maaaring i-update ang buong talambuhay sa Admin Portal.', '["Audit and verify block financial statements and receipts", "Support transparency and accountability across block activities"]'::jsonb, 'BSCE 1A', '/images/officers/auditor-rise-avelino.png', 'BSCE 1A Auditor Rise Avelino official graphic', 5, 'published', false),
  ('20000000-0000-4000-8000-000000000006', 'Gian Carlo Magtanong', 'PIO', 'Public Information Officer (PIO)', 'Official BSCE 1A Public Information Officer. Full officer bio can be updated in the Admin Portal.', 'Opisyal na PIO ng BSCE 1A. Maaaring i-update ang buong talambuhay sa Admin Portal.', '["Disseminate verified block announcements and event communications", "Coordinate approved class graphics and public documentation"]'::jsonb, 'BSCE 1A', '/images/officers/pio-gian-carlo-magtanong.png', 'BSCE 1A PIO Gian Carlo Magtanong official graphic', 6, 'published', false),
  ('20000000-0000-4000-8000-000000000007', 'Crystal Bilugan', 'Officer', 'Opisyal ng Block (Officer)', 'Official BSCE 1A Officer. Full officer bio can be updated in the Admin Portal.', 'Opisyal ng BSCE 1A. Maaaring i-update ang buong talambuhay sa Admin Portal.', '["Assist class officers in organizing block activities and coordination", "Support student welfare and section communication"]'::jsonb, 'BSCE 1A', '/images/officers/officer-crystal-bilugan.png', 'BSCE 1A Officer Crystal Bilugan official graphic', 7, 'published', false)
on conflict (id) do nothing;

-- Subjects
insert into public.subjects (
  id, code, title, title_fil, semester, units, description, status, is_placeholder
) values
  ('30000000-0000-4000-8000-000000000001', 'CEOR 0112', 'Civil Engineering Orientation', 'Oryentasyon sa Civil Engineering', '1st Year · 1st Semester', 2, '[Placeholder Syllabus Summary] Introduction to civil engineering disciplines, structural/geotechnical/water/transportation tracks, ethics, and professional practice.', 'published', true),
  ('30000000-0000-4000-8000-000000000002', 'EMATH 101', 'Calculus 1 (Differential & Integral Foundations)', 'Kalkulo 1 (Mga Pundasyon)', '1st Year · 1st Semester', 3, '[Placeholder Syllabus Summary] Limits, continuity, derivatives, optimization, and integration methods applied to engineering problem solving.', 'published', true),
  ('30000000-0000-4000-8000-000000000003', 'ECHEM 101', 'Chemistry for Engineers', 'Kimika para sa mga Inhinyero', '1st Year · 1st Semester', 4, '[Placeholder Syllabus Summary] Stoichiometry, materials chemistry, thermochemistry, electrochemistry, and construction material interactions.', 'published', true),
  ('30000000-0000-4000-8000-000000000004', 'EDRAW 101', 'Engineering Drawing and Plans', 'Pagguhit at Plano sa Inhinyeriya', '1st Year · 1st Semester', 1, '[Placeholder Syllabus Summary] Orthographic projection, dimensioning standards, lettering, and reading structural/civil plans.', 'published', true)
on conflict (id) do nothing;

-- Resources
insert into public.resources (
  id, subject_id, subject_code, title, description, resource_type, external_url, status, is_placeholder
) values
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'CEOR 0112', 'ASCE Code of Ethics — Public Reference', 'Lawful public reference on engineering ethics, public safety responsibility, and professional conduct.', 'reference', 'https://www.asce.org/career-growth/ethics/code-of-ethics', 'published', false)
on conflict (id) do nothing;

-- Online Library Books (Civil Engineering first + direct open-access/preview URLs)
insert into public.library_books (
  id, slug, title, author, subject, category, description, availability, format, preview_notes, source_url, source_label, license_notes, featured, status, is_placeholder
) values
  ('50000000-0000-4000-8000-000000000001', 'mit-ocw-civil-engineering-mechanics-materials', 'Engineering Mechanics I (MIT OCW 1.050)', 'Prof. Franz-Josef Ulm & Prof. Markus Buehler (MIT OCW)', 'Civil Engineering', 'Civil Engineering', 'Open-access lecture notes and problem sets covering statics, deformable bodies, stress, strain, elasticity, and structural failure for Civil Engineering.', 'free_full_access', 'web', 'Full open courseware lecture notes and assignments available directly via MIT OpenCourseWare under Creative Commons BY-NC-SA.', 'https://ocw.mit.edu/courses/1-050-engineering-mechanics-i-fall-2007/', 'MIT OpenCourseWare (CC BY-NC-SA)', 'Open educational resource (Creative Commons BY-NC-SA).', true, 'published', false),
  ('50000000-0000-4000-8000-000000000002', 'structural-analysis-reference-preview', 'Structural Analysis (Catalog & Borrowable Preview)', 'R. C. Hibbeler (Open Library Catalog)', 'Structural Analysis', 'Civil Engineering', 'Standard textbook reference for determinate trusses, shear/moment diagrams, and structural loads. Linked externally to Open Library for preview/borrowing; never redistributed here.', 'preview_only', 'reference', 'Copyrighted edition — preview and borrowing lookup via Internet Archive Open Library.', 'https://openlibrary.org/works/OL1865036W/Structural_analysis', 'Open Library Work Page', 'Publisher copyright — Preview / Borrow Only via Open Library.', true, 'published', false),
  ('50000000-0000-4000-8000-000000000003', 'openstax-calculus-volume-1', 'Calculus Volume 1', 'Gilbert Strang, Edwin Herman et al. (OpenStax)', 'Engineering Mathematics', 'Engineering Mathematics', 'Comprehensive peer-reviewed open textbook covering limits, derivatives, applications of differentiation, and introduction to integration.', 'free_full_access', 'web', 'Free full textbook ready to read online (web + PDF) lawfully published by OpenStax (Rice University) under CC BY-NC-SA 4.0.', 'https://openstax.org/books/calculus-volume-1/pages/1-introduction', 'OpenStax Direct Reader', 'Creative Commons Attribution-NonCommercial-ShareAlike 4.0.', true, 'published', false),
  ('50000000-0000-4000-8000-000000000004', 'openstax-university-physics-vol-1', 'University Physics Volume 1', 'Samuel J. Ling, Jeff Sanny, William Moebs (OpenStax)', 'Engineering Physics', 'Physics', 'Calculus-based physics covering units, vectors, statics, Newton''s laws, work, energy, rotational motion, and fluid mechanics.', 'free_full_access', 'web', 'Free full textbook ready to read online via OpenStax under Creative Commons Attribution 4.0.', 'https://openstax.org/books/university-physics-volume-1/pages/1-introduction', 'OpenStax Direct Reader', 'Creative Commons Attribution 4.0 International.', false, 'published', false),
  ('50000000-0000-4000-8000-000000000005', 'openstax-chemistry-2e', 'Chemistry 2e', 'Paul Flowers, Klaus Theopold, Richard Langley (OpenStax)', 'Chemistry for Engineers', 'Chemistry', 'Foundational chemistry covering stoichiometry, chemical bonding, thermodynamics, kinetics, and electrochemistry for engineering freshmen.', 'free_full_access', 'web', 'Free full open-access text ready to read online via OpenStax.', 'https://openstax.org/books/chemistry-2e/pages/1-introduction', 'OpenStax Direct Reader', 'Creative Commons Attribution 4.0 International.', false, 'published', false),
  ('50000000-0000-4000-8000-000000000006', 'architectural-drafting-standards-guide', 'Engineering Drawings & Drafting Collection', 'Open Library Engineering Drawings Archive', 'Engineering Drawing & Plans', 'Architecture & Design', 'Curated collection of engineering drawing, orthographic projection, and technical drafting titles available for preview or borrowing.', 'preview_only', 'reference', 'External Open Library engineering drawings catalog & readable editions.', 'https://openlibrary.org/subjects/engineering_drawings', 'Open Library Engineering Drawings', 'Preview / borrow availability per Open Library edition.', false, 'published', false),
  ('50000000-0000-4000-8000-000000000007', 'think-python-engineering-computing', 'Think Python 2e — Engineering Computation Primer', 'Allen B. Downey', 'Computer Fundamentals & Programming', 'Computer & Technology', 'Accessible introduction to algorithmic problem solving and scripting useful for civil engineering numerical analysis.', 'free_full_access', 'web', 'Free online edition legally published by Green Tea Press.', 'https://greenteapress.com/wp/think-python-2e/', 'Green Tea Press (Free Full Access)', 'Creative Commons Attribution-NonCommercial 3.0.', false, 'published', false),
  ('50000000-0000-4000-8000-000000000008', 'purposive-communication-academic-writing-guide', 'Technical Writing (Open Oregon / UMN)', 'Annemarie Hamlin, Chris Rubio, Michele DeSilva', 'Purposive Communication', 'General Education', 'Open-access textbook on technical reports, audience analysis, clear documentation, and academic/engineering communication.', 'free_full_access', 'web', 'Direct read online and free downloads via University of Minnesota Open Textbook Library.', 'https://open.umn.edu/textbooks/783', 'Open Textbook Library', 'Creative Commons Attribution (Open Textbook Library).', false, 'published', false),
  ('50000000-0000-4000-8000-000000000009', 'elements-of-style-gutenberg', 'The Elements of Style (Direct HTML Reader)', 'William Strunk Jr.', 'Writing & Technical Clarity', 'Literature & References', 'Classic concise handbook on clear sentence structure, precision, and economy of words in technical and general writing.', 'free_full_access', 'web', 'Public domain full text ready to read immediately in HTML via Project Gutenberg.', 'https://www.gutenberg.org/files/37134/37134-h/37134-h.htm', 'Project Gutenberg Direct Reader', 'Public domain in the United States.', false, 'published', false)
on conflict (id) do nothing;

-- Curated Collections
insert into public.library_collections (
  id, slug, title, title_fil, description, description_fil, display_order, status, is_placeholder
) values
  ('60000000-0000-4000-8000-000000000001', 'essential-books-for-bsce-students', 'Essential Books for BSCE Students', 'Mahahalagang Aklat para sa mga Mag-aaral ng BSCE', 'Core Civil Engineering, Mechanics, Physics, and Chemistry references curated for first-year BSCE 1A foundations.', 'Mga pangunahing sanggunian sa Civil Engineering, Physics, at Chemistry para sa unang taon ng BSCE 1A.', 1, 'published', false),
  ('60000000-0000-4000-8000-000000000002', 'engineering-mathematics-picks', 'Engineering Mathematics Picks', 'Mga Piling Aklat sa Engineering Mathematics', 'Open-access Calculus and quantitative computation guides supporting freshman engineering math.', 'Mga bukas na sanggunian sa Kalkulo at pagtutuos para sa matematika ng inhinyeriya.', 2, 'published', false),
  ('60000000-0000-4000-8000-000000000003', 'editors-picks', 'Editor''s Picks', 'Mga Pili ng Editor', 'Cross-disciplinary highlights combining Civil Engineering orientation, technical communication, and style clarity.', 'Pinagsamang sanggunian sa inhinyeriya, komunikasyong teknikal, at malinaw na pagsulat.', 3, 'published', false)
on conflict (id) do nothing;

insert into public.collection_books (collection_id, book_id) values
  ('60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001'),
  ('60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000002'),
  ('60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000004'),
  ('60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000005'),
  ('60000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000003'),
  ('60000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000007'),
  ('60000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000001'),
  ('60000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000008'),
  ('60000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000009')
on conflict do nothing;
