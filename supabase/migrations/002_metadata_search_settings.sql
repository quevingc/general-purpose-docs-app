-- ============================================================
-- Migration 002: metadata tagging, fuzzy+full-text global search,
-- app_settings, and the doc-images storage bucket.
-- Run this in the Supabase SQL editor AFTER supabase/schema.sql.
-- Safe to re-run.
--
-- Note: search_vector is populated by a BEFORE INSERT/UPDATE trigger
-- rather than a GENERATED column. Postgres's to_tsvector(regconfig,
-- text) is STABLE, not IMMUTABLE (the text search config it points at
-- could theoretically be redefined later), and generated columns
-- require a strictly immutable expression — so a generated column
-- fails with "generation expression is not immutable". A trigger has
-- no such restriction and is the standard fix.
-- ============================================================

create extension if not exists pg_trgm;
create extension if not exists pgcrypto;

-- ---------- Metadata columns ----------
alter table projects add column if not exists description text;
alter table projects add column if not exists tags text[] not null default '{}';
alter table projects add column if not exists kind text not null default 'software'
  check (kind in ('software', 'research', 'document', 'other'));

alter table docs add column if not exists description text;
alter table docs add column if not exists tags text[] not null default '{}';
alter table docs add column if not exists kind text not null default 'software'
  check (kind in ('software', 'research', 'document', 'other'));

-- ---------- docs.search_vector (trigger-based) ----------
alter table docs drop column if exists search_vector;
alter table docs add column if not exists search_vector tsvector;

create or replace function docs_search_vector_update() returns trigger
language plpgsql as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(array_to_string(new.tags, ' '), '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.description, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.content, '')), 'C');
  return new;
end;
$$;

drop trigger if exists docs_search_vector_trigger on docs;
create trigger docs_search_vector_trigger
  before insert or update on docs
  for each row execute function docs_search_vector_update();

-- backfill rows that already existed before the trigger was created
update docs set search_vector =
  setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(array_to_string(tags, ' '), '')), 'A') ||
  setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(content, '')), 'C');

drop index if exists docs_search_idx;
create index docs_search_idx on docs using gin (search_vector);
create index if not exists docs_title_trgm_idx on docs using gin (title gin_trgm_ops);

-- ---------- projects.search_vector (trigger-based) ----------
alter table projects drop column if exists search_vector;
alter table projects add column if not exists search_vector tsvector;

create or replace function projects_search_vector_update() returns trigger
language plpgsql as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(array_to_string(new.tags, ' '), '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.tagline, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.description, '')), 'B');
  return new;
end;
$$;

drop trigger if exists projects_search_vector_trigger on projects;
create trigger projects_search_vector_trigger
  before insert or update on projects
  for each row execute function projects_search_vector_update();

update projects set search_vector =
  setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(array_to_string(tags, ' '), '')), 'A') ||
  setweight(to_tsvector('english', coalesce(tagline, '')), 'B') ||
  setweight(to_tsvector('english', coalesce(description, '')), 'B');

drop index if exists projects_search_idx;
create index projects_search_idx on projects using gin (search_vector);
create index if not exists projects_name_trgm_idx on projects using gin (name gin_trgm_ops);

-- ---------- Unified fuzzy + full-text search RPC ----------
-- Matches on full-text (stemmed) OR trigram similarity (typo-tolerant) OR
-- an exact tag match, across both projects and docs.
create or replace function global_search(search_query text, match_limit int default 20)
returns table (
  result_kind text,
  id uuid,
  title text,
  snippet text,
  tags text[],
  category_slug text,
  category_name text,
  project_slug text,
  project_name text,
  doc_slug text,
  rank real
)
language sql
stable
as $$
  with doc_matches as (
    select
      'doc'::text as result_kind,
      d.id,
      d.title,
      coalesce(nullif(d.description, ''), left(coalesce(d.content, ''), 200)) as snippet,
      d.tags,
      cat.slug as category_slug,
      cat.name as category_name,
      p.slug as project_slug,
      p.name as project_name,
      d.slug as doc_slug,
      (
        coalesce(ts_rank(d.search_vector, websearch_to_tsquery('english', search_query)), 0)
        + coalesce(similarity(d.title, search_query), 0) * 0.6
      ) as rank
    from docs d
    join projects p on p.id = d.project_id
    join categories cat on cat.id = p.category_id
    where d.published = true
      and (
        d.search_vector @@ websearch_to_tsquery('english', search_query)
        or d.title % search_query
        or exists (select 1 from unnest(d.tags) t where t % search_query or t = lower(search_query))
      )
  ),
  project_matches as (
    select
      'project'::text as result_kind,
      p.id,
      p.name as title,
      coalesce(nullif(p.description, ''), p.tagline, '') as snippet,
      p.tags,
      cat.slug as category_slug,
      cat.name as category_name,
      p.slug as project_slug,
      p.name as project_name,
      null::text as doc_slug,
      (
        coalesce(ts_rank(p.search_vector, websearch_to_tsquery('english', search_query)), 0)
        + coalesce(similarity(p.name, search_query), 0) * 0.6
      ) as rank
    from projects p
    join categories cat on cat.id = p.category_id
    where p.published = true
      and (
        p.search_vector @@ websearch_to_tsquery('english', search_query)
        or p.name % search_query
        or exists (select 1 from unnest(p.tags) t where t % search_query or t = lower(search_query))
      )
  )
  select * from doc_matches
  union all
  select * from project_matches
  order by rank desc
  limit match_limit;
$$;

grant execute on function global_search(text, int) to anon, authenticated;

-- ============================================================
-- App settings (branding, theme, fonts, footer links)
-- Singleton row (id = 1). Publicly readable so the public site can
-- apply branding; only authenticated (admin) can write.
-- ============================================================
create table if not exists app_settings (
  id int primary key default 1 check (id = 1),
  app_title text not null default 'Docs',
  logo_url text,
  accent_color text not null default '#1ebca1',
  font_family text not null default 'Inter',
  font_size_scale text not null default 'md' check (font_size_scale in ('sm', 'md', 'lg')),
  default_theme text not null default 'dark' check (default_theme in ('dark', 'light')),
  links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into app_settings (id) values (1) on conflict (id) do nothing;

alter table app_settings enable row level security;

drop policy if exists "settings are publicly readable" on app_settings;
create policy "settings are publicly readable"
  on app_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "authenticated can update settings" on app_settings;
create policy "authenticated can update settings"
  on app_settings for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "authenticated can insert settings" on app_settings;
create policy "authenticated can insert settings"
  on app_settings for insert
  to authenticated
  with check (true);

-- ============================================================
-- Storage bucket for uploaded images (doc content, cover images, logo)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('doc-images', 'doc-images', true)
on conflict (id) do nothing;

drop policy if exists "public can view doc images" on storage.objects;
create policy "public can view doc images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'doc-images');

drop policy if exists "authenticated can upload doc images" on storage.objects;
create policy "authenticated can upload doc images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'doc-images');

drop policy if exists "authenticated can update doc images" on storage.objects;
create policy "authenticated can update doc images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'doc-images');

drop policy if exists "authenticated can delete doc images" on storage.objects;
create policy "authenticated can delete doc images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'doc-images');
