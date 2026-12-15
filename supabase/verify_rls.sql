-- ONEBLOCK RLS Verification Queries (run in Supabase SQL Editor after migration)
-- 1. Confirm RLS is enabled on every public table (should return 0 rows with rowsecurity = false):
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and rowsecurity = false;

-- 2. Simulate anon role and verify private tables return permission denied / 0 rows:
begin;
set local role anon;
-- Public published queries should succeed:
select count(*) as published_notices from public.notice_posts;
select count(*) as published_books from public.library_books;
-- Private tables should return 0 rows or fail with RLS denial (uncomment individually to test):
-- select * from public.feedback;
-- select * from public.admin_sessions;
-- select * from public.admin_credentials;
-- insert into public.notice_posts (title, body, category) values ('x', 'y', 'announcement');
rollback;
