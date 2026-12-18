-- Phase 13: let projects be hidden without deleting them.
-- The admin's "Visible on portfolio" switch writes this column, and the public site
-- already skips rows where it is false. Run once in the Supabase SQL Editor.

alter table projects add column if not exists active boolean not null default true;
