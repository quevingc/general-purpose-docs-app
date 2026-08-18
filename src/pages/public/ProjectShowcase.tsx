import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProjectBySlug, getDocsForProject } from "@/lib/queries";
import { buildDocTree, flattenDocTree } from "@/types";
import type { Category, Project, Doc } from "@/types";
import DocContent from "@/components/DocContent";

export default function ProjectShowcase() {
  const { categorySlug, projectSlug } = useParams();
  const [category, setCategory] = useState<Category | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [firstDocSlug, setFirstDocSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!categorySlug || !projectSlug) return;
    getProjectBySlug(categorySlug, projectSlug)
      .then(async ({ category, project }) => {
        setCategory(category);
        setProject(project);
        const docs: Doc[] = await getDocsForProject(project.id);
        const flat = flattenDocTree(buildDocTree(docs));
        if (flat.length > 0) setFirstDocSlug(flat[0].slug);
      })
      .catch((e) => setError(e.message));
  }, [categorySlug, projectSlug]);

  if (error) return <main className="mx-auto max-w-[1400px] px-6 py-16 text-text-muted">Not found.</main>;
  if (!project || !category) return <main className="mx-auto max-w-[1400px] px-6 py-16 text-text-muted">Loading…</main>;

  return (
    <main className="mx-auto max-w-[900px] px-6 py-16">
      <p className="mb-2 text-[14px] font-medium text-text-muted">
        <Link to={`/c/${category.slug}`} className="hover:text-brand-teal">
          {category.name}
        </Link>
      </p>
      <h1>{project.name}</h1>
      {project.tagline && <p className="mt-3 text-[16px] leading-[28px] text-text-secondary">{project.tagline}</p>}

      {firstDocSlug && (
        <Link
          to={`/p/${category.slug}/${project.slug}/docs/${firstDocSlug}`}
          className="mt-6 inline-flex h-9 items-center rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim transition-colors"
        >
          Read the docs →
        </Link>
      )}

      {project.showcase_content && (
        <div className="mt-12">
          <DocContent content={project.showcase_content} contentType={project.showcase_content_type} />
        </div>
      )}
    </main>
  );
}
