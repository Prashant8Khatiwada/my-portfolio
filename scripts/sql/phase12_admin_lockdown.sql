-- Phase 12: Restrict admin rights to listed admins.
-- Before: every policy checked auth.role() = 'authenticated', and public sign-up is ON,
-- so anyone who registered could edit content, read messages and delete storage files.
-- 1. Run all of it in the Supabase SQL Editor. Safe to re-run. It makes the only existing account the admin.
-- 2. Also: Dashboard > Authentication > Sign In / Providers > turn OFF "Allow new users to sign up".

create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security; -- no policies: unreadable via the API

insert into public.admins (user_id)
select id from auth.users where (select count(*) from auth.users) = 1
on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Content tables
drop policy if exists "auth write projects" on projects;
drop policy if exists "auth write testimonials" on testimonials;
drop policy if exists "auth write timeline" on timeline;
drop policy if exists "auth write skills" on skills;
drop policy if exists "auth write services" on services;
drop policy if exists "admin update profile" on profile;
drop policy if exists "admin write projects" on projects;
drop policy if exists "admin write testimonials" on testimonials;
drop policy if exists "admin write timeline" on timeline;
drop policy if exists "admin write skills" on skills;
drop policy if exists "admin write services" on services;
drop policy if exists "admin write profile" on profile;
create policy "admin write projects" on projects for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write testimonials" on testimonials for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write timeline" on timeline for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write skills" on skills for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write services" on services for all using (public.is_admin()) with check (public.is_admin());
create policy "admin write profile" on profile for all using (public.is_admin()) with check (public.is_admin());

-- Private data (contact messages = visitor PII, analytics)
drop policy if exists "auth read messages" on messages;
drop policy if exists "auth read all page_views" on page_views;
drop policy if exists "auth read visitors" on visitors;
drop policy if exists "admin manage messages" on messages;
drop policy if exists "admin read page_views" on page_views;
drop policy if exists "admin read visitors" on visitors;
create policy "admin manage messages" on messages for all using (public.is_admin()) with check (public.is_admin());
create policy "admin read page_views" on page_views for select using (public.is_admin());
create policy "admin read visitors" on visitors for select using (public.is_admin());

-- Public inserts: cap sizes so the anon key can't be used to stuff huge rows
alter table messages drop constraint if exists messages_size;
alter table messages add constraint messages_size check (
  length(coalesce(name,'')) <= 200 and length(coalesce(email,'')) <= 320 and length(coalesce(message,'')) <= 5000) not valid;
alter table page_views drop constraint if exists page_views_size;
alter table page_views add constraint page_views_size check (
  length(path) <= 500 and length(coalesce(referrer,'')) <= 1000 and length(coalesce(user_agent,'')) <= 1000) not valid;

-- Storage bucket
drop policy if exists "portfolio auth upload" on storage.objects;
drop policy if exists "portfolio auth update" on storage.objects;
drop policy if exists "portfolio auth delete" on storage.objects;
drop policy if exists "portfolio admin insert" on storage.objects;
drop policy if exists "portfolio admin update" on storage.objects;
drop policy if exists "portfolio admin delete" on storage.objects;
create policy "portfolio admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_admin());
create policy "portfolio admin update" on storage.objects for update to authenticated
  using (bucket_id = 'portfolio' and public.is_admin()) with check (bucket_id = 'portfolio' and public.is_admin());
create policy "portfolio admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());

-- Self-check: must return 1 row. If 0, there is more than one account: insert the right user id into public.admins by hand.
select count(*) as admin_count from public.admins;
