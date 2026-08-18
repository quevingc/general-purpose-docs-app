-- ============================================================
-- Migration 003: explicit privilege grants for the Data API roles.
--
-- If your project has "Automatically expose new tables" turned OFF in
-- Database Settings (recommended, and what these docs suggest) then
-- Supabase does NOT auto-grant table privileges to `anon`/`authenticated`
-- when a table is created via the SQL editor. Without that base GRANT,
-- PostgREST returns 403 Forbidden on every request to the table —
-- before your Row Level Security policies are ever evaluated. RLS
-- controls which *rows* a role can see once it's allowed to touch the
-- table at all; this migration grants that base access explicitly.
--
-- Safe to re-run.
-- ============================================================

grant usage on schema public to anon, authenticated;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

grant select on public.docs to anon, authenticated;
grant insert, update, delete on public.docs to authenticated;

grant select on public.app_settings to anon, authenticated;
grant insert, update on public.app_settings to authenticated;
