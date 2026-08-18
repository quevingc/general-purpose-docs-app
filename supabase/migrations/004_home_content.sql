-- ============================================================
-- Migration 004: editable homepage hero text.
-- Safe to re-run.
-- ============================================================

alter table app_settings add column if not exists home_content jsonb not null default '{
  "eyebrow": "Projects & documentation",
  "title": "Everything I build, written down.",
  "subtitle": "Browse projects by category, read the docs, or see how each one came together."
}'::jsonb;

-- `links` moved from a fixed {github, proton, facebook, gmail} object to an
-- array of {id, category, label?, value} entries (see src/types/index.ts).
-- Existing rows still holding the old object shape are reset to an empty
-- array rather than migrated field-by-field, since the app doesn't have
-- any real links configured yet at the time of this migration.
alter table app_settings alter column links set default '[]'::jsonb;
update app_settings set links = '[]'::jsonb where jsonb_typeof(links) is distinct from 'array';

-- No new RLS policies needed — home_content lives on the same
-- app_settings row already covered by the policies in migration 002
-- (publicly readable, authenticated can update).
