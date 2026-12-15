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
