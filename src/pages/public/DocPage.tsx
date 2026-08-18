import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProjectBySlug, getDocsForProject } from "@/lib/queries";
import { buildDocTree, flattenDocTree } from "@/types";
import type { Category, Project, Doc, DocNode } from "@/types";
import DocSidebar from "@/components/DocSidebar";
import TocSidebar from "@/components/TocSidebar";
import DocContent from "@/components/DocContent";

export default function DocPage() {
  const { categorySlug, projectSlug, docSlug } = useParams();
  const [category, setCategory] = useState<Category | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [tree, setTree] = useState<DocNode[]>([]);
  const [flat, setFlat] = useState<DocNode[]>([]);
  const [activeDoc, setActiveDoc] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!categorySlug || !projectSlug) return;
    getProjectBySlug(categorySlug, projectSlug)
      .then(async ({ category, project }) => {
        setCategory(category);
        setProject(project);
        const docs = await getDocsForProject(project.id);
        const t = buildDocTree(docs);
        setTree(t);
        setFlat(flattenDocTree(t));
      })
      .catch((e) => setError(e.message));
  }, [categorySlug, projectSlug]);

  useEffect(() => {
    const doc = flat.find((d) => d.slug === docSlug) ?? null;
    setActiveDoc(doc);
  }, [flat, docSlug]);

  if (error) return <main className="mx-auto max-w-[1400px] px-6 py-16 text-text-muted">Not found.</main>;
  if (!project || !category) return <main className="mx-auto max-w-[1400px] px-6 py-16 text-text-muted">Loading…</main>;

  const basePath = `/p/${category.slug}/${project.slug}/docs`;
  const idx = flat.findIndex((d) => d.slug === docSlug);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;

  return (
    <div className="mx-auto flex max-w-[1400px]">
      {/* Left sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border-subtle px-4 py-8 lg:block">
        <div className="sticky top-20">
          <DocSidebar tree={tree} basePath={basePath} activeSlug={docSlug} projectName={project.name} />
        </div>
      </aside>

      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed bottom-6 left-6 z-30 flex h-10 items-center gap-2 rounded-full bg-surface-raised border border-border-mid px-4 text-[13px] text-text-primary shadow-lg lg:hidden"
      >
        Menu
      </button>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)}>
          <aside
            className="h-full w-72 overflow-y-auto bg-surface-base px-4 py-8"
            onClick={(e) => e.stopPropagation()}
          >
            <DocSidebar
              tree={tree}
              basePath={basePath}
              activeSlug={docSlug}
              projectName={project.name}
              onNavigate={() => setSidebarOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Content */}
      <main className="min-w-0 flex-1 px-6 py-10 lg:px-10">
        {!activeDoc ? (
          <p className="text-[14px] text-text-muted">Page not found.</p>
        ) : (
          <>
            <p className="mb-2 text-[14px] font-medium text-text-muted">
              <Link to={`/p/${category.slug}/${project.slug}`} className="hover:text-brand-teal">
                {project.name}
              </Link>
            </p>
            <h1 className="mb-8">{activeDoc.title}</h1>
            <DocContent ref={contentRef} content={activeDoc.content ?? ""} contentType={activeDoc.content_type} />

            <div className="mt-16 flex items-center justify-between gap-4 border-t border-border-subtle pt-6 text-[14px]">
              {prev ? (
                <Link to={`${basePath}/${prev.slug}`} className="text-text-secondary hover:text-brand-teal">
                  ← {prev.title}
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link to={`${basePath}/${next.slug}`} className="text-text-secondary hover:text-brand-teal">
                  {next.title} →
                </Link>
              )}
            </div>
          </>
        )}
      </main>

      {/* Right TOC */}
      <aside className="hidden w-56 shrink-0 px-4 py-10 xl:block">
        <TocSidebar containerRef={contentRef} />
      </aside>
    </div>
  );
}
