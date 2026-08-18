import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategoriesWithProjects } from "@/lib/queries";
import { useSettings } from "@/context/SettingsContext";
import type { Category, Project } from "@/types";

interface Group {
  category: Category;
  projects: Project[];
}

export default function Home() {
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { settings } = useSettings();

  useEffect(() => {
    getCategoriesWithProjects()
      .then(setGroups)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <main className="mx-auto max-w-[1400px] px-6">
      <section className="border-b border-border-subtle py-20">
        <p className="mb-3 text-[14px] font-medium text-brand-teal">{settings.home_content.eyebrow}</p>
        <h1 className="max-w-2xl text-text-primary">{settings.home_content.title}</h1>
        <p className="mt-4 max-w-xl text-[16px] leading-[28px] text-text-secondary">
          {settings.home_content.subtitle}
        </p>
      </section>

      {error && <p className="py-10 text-[14px] text-text-muted">Couldn't load content: {error}</p>}

      {!groups && !error && <p className="py-10 text-[14px] text-text-muted">Loading…</p>}

      {groups?.every((g) => g.projects.length === 0) && (
        <p className="py-10 text-[14px] text-text-muted">
          Nothing published yet. Head to <Link to="/admin/login" className="text-brand-teal underline">/admin</Link> to add a project.
        </p>
      )}

      {groups?.map(({ category, projects }) =>
        projects.length === 0 ? null : (
          <section key={category.id} className="py-12">
            <div className="mb-6 flex items-baseline justify-between">
              <h2>{category.name}</h2>
              <Link to={`/c/${category.slug}`} className="text-[14px] text-brand-teal hover:underline">
                View all
              </Link>
            </div>
            {category.description && (
              <p className="mb-6 max-w-2xl text-[14px] text-text-secondary">{category.description}</p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <Link
                  key={p.id}
                  to={`/p/${category.slug}/${p.slug}`}
                  className="group rounded-lg border border-border-subtle bg-surface-raised p-5 transition-colors hover:border-border-mid"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-brand-teal/10 text-brand-teal font-semibold">
                    {p.name.slice(0, 1).toUpperCase()}
                  </div>
                  <h3 className="text-[16px] font-semibold text-text-primary group-hover:text-brand-teal transition-colors">
                    {p.name}
                  </h3>
                  {p.tagline && <p className="mt-1 text-[14px] leading-[20px] text-text-secondary">{p.tagline}</p>}
                </Link>
              ))}
            </div>
          </section>
        )
      )}
    </main>
  );
}
