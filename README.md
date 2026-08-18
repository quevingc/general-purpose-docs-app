# Docs App

A Turso-docs-styled documentation & portfolio site: a public site (browse
projects by category, read docs, view project showcases, fuzzy full-text
search) and an admin CMS (single-login, Supabase-backed) to manage all of
it — including your own branding, theme, homepage text, and footer links.
Installable as a PWA.

Stack: **Vite + React + TypeScript + Tailwind v4 + React Router + Supabase**
(Postgres, Auth, Storage, full-text + trigram search).

## Content model

```
Category ("Open Source", "Research", "Client Work", ...)
  └─ Project (has a showcase page, tags, a type, and a description)
       └─ Doc tree (nested pages: parent_id → children), each page
          is markdown OR rich text, and carries its own tags/type/
          description too
```

This isn't limited to software docs — a project's "type" (Software /
Research / Document / Other) and free-form tags let you use the same
structure for app documentation, research write-ups, or any other body
of work.

- Public site: `/`, `/c/:categorySlug`, `/p/:categorySlug/:projectSlug`
  (showcase), `/p/:categorySlug/:projectSlug/docs/:docSlug` (doc reader,
  3-column layout), `/search?q=...` (fuzzy + full-text, across both
  projects and docs).
- Admin: `/admin/login`, `/admin` (dashboard), `/admin/categories`,
  `/admin/projects`, `/admin/projects/:id` (edit + showcase editor),
  `/admin/projects/:id/docs` (doc tree), `/admin/docs/:id` (page editor),
  `/admin/settings` (branding, theme, fonts, homepage text, footer
  links, Supabase connection). A "Public Portal" link in the admin
  sidebar goes back to the public site; on small screens the sidebar
  collapses into a row of icon buttons above the page content.

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run, in order:
   - `supabase/schema.sql` — base tables, RLS.
   - `supabase/migrations/002_metadata_search_settings.sql` — tags/type
     metadata, the fuzzy+full-text search function, `app_settings`, and
     the `doc-images` storage bucket.
   - `supabase/migrations/003_grants.sql` — **required if you have
     "Automatically expose new tables" turned off** in
     Database Settings → API (the recommended setting). Without it
     every request 403s, even though RLS policies look correct —
     RLS only governs row access *after* the role is allowed to touch
     the table at all, and this is the grant that allows that.
   - `supabase/migrations/004_home_content.sql` — adds editable homepage
     hero text and switches `app_settings.links` to an array (see
     **Footer links** below).
3. Go to **Authentication → Users → Add user** and create your own
   admin login (email + password). That's the only account you need —
   there's no public sign-up flow.
4. Grab your **Project URL** and **anon public key** from
   **Project Settings → API**.

## 2. Configure the app

```bash
cp .env.example .env
```

Fill in:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 3. Run it

```bash
npm install
npm run dev
```

Visit `http://localhost:5173` for the public site and
`http://localhost:5173/admin/login` to sign in.

## 4. Make it yours

Everything below lives in **Admin → Settings**, is stored in Supabase
(`app_settings` table), and syncs across every device automatically:

- App title, logo (upload an image file directly)
- Accent color, default theme (dark/light), font, reading font size
- Homepage hero text (eyebrow line, headline, subtitle)
- Footer links (see below)

Also in Settings: a **Supabase connection** panel. Since the app needs
*some* Supabase project to even load Settings from, this can't literally
rewrite your deployed `.env` file — but saving it here immediately
repoints this device (persists across reloads) and gives you a
ready-to-paste `.env` snippet so you can make the same change permanent
on every device with a redeploy.

### Footer links

Add as many links as you want, each with a **category** (GitHub, X/Twitter,
Instagram, Facebook, LinkedIn, YouTube, Discord, Email, Website, or Other)
— the category picks the icon shown in the footer. Reorder with the ↑/↓
buttons or remove with ×.

The **Email** category is different from the rest: enter a bare address
(`you@example.com`, not a `mailto:` link), and it renders as a
copy-to-clipboard button in the footer instead of a link.

## 5. Add content

In the admin:

1. **Categories** → create one (e.g. "Open Source", "Research").
2. **Projects** → create one under that category: name, type (Software /
   Research / Document / Other), tags, description, tagline, showcase
   content (markdown or rich text — both support inline image uploads
   and tables), toggle **Published**.
3. Open the project → **Docs** → add pages, nest them under a parent
   page to build the sidebar tree, tag/type/describe each one, toggle
   **Published** per page.

Only published projects/docs are visible on the public site; drafts stay
visible to you in the admin. Saving anywhere in the admin shows a toast
confirmation. Doc/project slugs auto-generate from the title as you
type — edit the slug field directly if you want something different.

## Search

Full-text (stemmed, ranked) **and** trigram fuzzy matching are combined
in a single Postgres function (`global_search`, see the migration file),
so a typo like "paunawa" still finds "Paunawa". It searches project
names/tags/descriptions and doc titles/tags/descriptions/content
together, and only returns published results.

## Images & tables

Any markdown or rich-text editor (doc content, project showcase) has an
**Insert image** / **Image** toolbar button that uploads directly to the
`doc-images` Supabase Storage bucket and inserts the resulting URL.
Project cover images and the site logo can be uploaded the same way.

The rich-text editor also has a **Table** button (inserts a 3×3 table
with a header row) plus contextual +Col/+Row/−Col/−Row/Delete table
controls once your cursor is inside one; columns are drag-resizable.

## Installable app (PWA)

The app is installable on desktop and mobile (Add to Home Screen /
install prompt). This needs four static image files that **aren't**
part of the repo — add your own under `public/`:

| File | Size | Notes |
|---|---|---|
| `public/pwa-192x192.png` | 192×192 | |
| `public/pwa-512x512.png` | 512×512 | |
| `public/pwa-maskable-512x512.png` | 512×512 | Keep the icon within the center ~80% — OS install icons crop to a circle/rounded-square and clip anything near the edges |
| `public/apple-touch-icon.png` | 180×180 | No transparency — iOS ignores alpha and shows black instead |

A placeholder `public/favicon.svg` (browser tab icon) is included —
replace it with your own anytime.

The install name/short name and theme color are set at build time in
`vite.config.ts`'s `VitePWA({ manifest: {...} })` block — unlike the
in-app branding in Settings, this is baked into the build, so update it
there and redeploy if you want to change what shows under the icon once
installed.

## Deploying

Any static host works (Vercel, Netlify, Cloudflare Pages):

```bash
npm run build
```

Set the same `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` as
environment variables on the host.

### SPA fallback routing (important)

Because routing happens entirely client-side (React Router), your host
needs to serve `index.html` for *any* path that doesn't match a real
file — otherwise deep links like `/p/foo/bar/docs/baz` or `/admin`, and
even the *homepage itself if it's not literally `/`*, 404 on a hard
refresh. A `vercel.json` with the right rewrite rule is already included
in this repo:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

- **Vercel:** `vercel.json` above is picked up automatically — just
  make sure it's in the project root when you deploy/redeploy.
- **Netlify:** add a `_redirects` file (or `netlify.toml` redirect):
  ```
  /*  /index.html  200
  ```
- **Cloudflare Pages:** supports SPA fallback automatically for Vite
  projects in most cases; otherwise add a `_redirects` file as above.

## Notes / things to extend later

- Multiple admins: RLS policies currently grant any authenticated user
  full write access. If you add more editors, add an `admins` allow-list
  table and check `auth.uid()` against it in the policies instead.
- Doc reordering is a numeric `sort_order` field edited per page; a
  drag-and-drop tree editor would be a nice follow-up.
- The font picker offers a curated set (Inter, System UI, Georgia,
  JetBrains Mono) that don't need extra font files loaded; adding more
  Google Fonts means adding a `<link>` in `index.html` and a matching
  entry in `SettingsContext.tsx`'s `FONT_STACKS`.
