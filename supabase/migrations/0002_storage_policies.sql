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
