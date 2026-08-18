import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCategoryBySlug, getProjectsForCategory } from "@/lib/queries";
import type { Category, Project } from "@/types";

export default function CategoryPage() {
  const { categorySlug } = useParams();
  const [category, setCategory] = useState<Category | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!categorySlug) return;
    getCategoryBySlug(categorySlug)
      .then(async (c) => {
        setCategory(c);
        setProjects(await getProjectsForCategory(c.id));
      })
      .catch((e) => setError(e.message));
  }, [categorySlug]);

  if (error) return <main className="mx-auto max-w-[1400px] px-6 py-16 text-text-muted">Not found.</main>;
  if (!category) return <main className="mx-auto max-w-[1400px] px-6 py-16 text-text-muted">Loading…</main>;

  return (
    <main className="mx-auto max-w-[1400px] px-6 py-16">
      <p className="mb-2 text-[14px] font-medium text-brand-teal">Category</p>
      <h1>{category.name}</h1>
      {category.description && (
        <p className="mt-4 max-w-2xl text-[16px] leading-[28px] text-text-secondary">{category.description}</p>
      )}

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link
            key={p.id}
            to={`/p/${category.slug}/${p.slug}`}
            className="group rounded-lg border border-border-subtle bg-surface-raised p-5 transition-colors hover:border-border-mid"
          >
            <h3 className="text-[16px] font-semibold text-text-primary group-hover:text-brand-teal transition-colors">
              {p.name}
            </h3>
            {p.tagline && <p className="mt-1 text-[14px] leading-[20px] text-text-secondary">{p.tagline}</p>}
          </Link>
        ))}
        {projects.length === 0 && <p className="text-[14px] text-text-muted">No projects here yet.</p>}
      </div>
    </main>
  );
}
