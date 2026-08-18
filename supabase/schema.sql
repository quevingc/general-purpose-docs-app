-- ============================================================
-- Turso-style docs app — Supabase schema
-- Run this in the Supabase SQL editor (or `supabase db push`).
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- Categories ----------
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Projects ----------
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete cascade,
  name text not null,
  slug text not null,
  tagline text,
  showcase_content text,
  showcase_content_type text not null default 'markdown'
    check (showcase_content_type in ('markdown', 'richtext')),
  cover_image_url text,
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category_id, slug)
);

-- ---------- Docs (tree via parent_id) ----------
create table if not exists docs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  parent_id uuid references docs(id) on delete cascade,
  title text not null,
  slug text not null,
  content text,
  content_type text not null default 'markdown'
    check (content_type in ('markdown', 'richtext')),
  published boolean not null default false,
  sort_order int not null default 0,
  -- Populated by a trigger below, not a GENERATED column: Postgres's
  -- to_tsvector(regconfig, text) is STABLE, not IMMUTABLE, which
  -- generated columns require ("generation expression is not
  -- immutable"). A trigger has no such restriction.
  search_vector tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, slug)
);

create or replace function docs_search_vector_update() returns trigger
language plpgsql as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.content, '')), 'B');
  return new;
end;
$$;

drop trigger if exists docs_search_vector_trigger on docs;
create trigger docs_search_vector_trigger
  before insert or update on docs
  for each row execute function docs_search_vector_update();

create index if not exists docs_search_idx on docs using gin (search_vector);
create index if not exists docs_project_idx on docs (project_id);
create index if not exists docs_parent_idx on docs (parent_id);
create index if not exists projects_category_idx on projects (category_id);

-- ============================================================
-- Row Level Security
-- Public (anon) role: read-only, published rows only.
-- Authenticated role: full read/write (single admin account model —
-- add a role/allow-list check here if you add more admin users later).
-- ============================================================

alter table categories enable row level security;
alter table projects enable row level security;
alter table docs enable row level security;

-- Categories: public can read all (they carry no draft state themselves)
create policy "categories are publicly readable"
  on categories for select
  to anon, authenticated
  using (true);

create policy "authenticated can manage categories"
  on categories for all
  to authenticated
  using (true)
  with check (true);

-- Projects: public can read published only
create policy "published projects are publicly readable"
  on projects for select
  to anon
  using (published = true);

create policy "authenticated can read all projects"
  on projects for select
  to authenticated
  using (true);

create policy "authenticated can manage projects"
  on projects for insert
  to authenticated
  with check (true);

create policy "authenticated can update projects"
  on projects for update
  to authenticated
  using (true)
  with check (true);

create policy "authenticated can delete projects"
  on projects for delete
  to authenticated
  using (true);

-- Docs: public can read published only
create policy "published docs are publicly readable"
  on docs for select
  to anon
  using (published = true);

create policy "authenticated can read all docs"
  on docs for select
  to authenticated
  using (true);

create policy "authenticated can manage docs"
  on docs for insert
  to authenticated
  with check (true);

create policy "authenticated can update docs"
  on docs for update
  to authenticated
  using (true)
  with check (true);

create policy "authenticated can delete docs"
  on docs for delete
  to authenticated
  using (true);

-- ============================================================
-- Admin user
-- Create your single admin login from the Supabase dashboard:
-- Authentication → Users → Add user (email + password).
-- Any authenticated user can manage content under the policies
-- above — since this app is single-admin, that's sufficient.
-- If you later add more staff, tighten these policies to check
-- auth.uid() against an `admins` allow-list table instead.
-- ============================================================

-- ============================================================
-- Seed data (optional — safe to delete)
-- ============================================================
insert into categories (name, slug, description, sort_order)
values ('Open Source', 'open-source', 'Public projects and libraries.', 0)
on conflict (slug) do nothing;
