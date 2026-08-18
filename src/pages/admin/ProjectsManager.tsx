import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import type { Project, Category } from "@/types";

export default function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const navigate = useNavigate();

  const load = async () => {
    const [{ data: p }, { data: c }] = await Promise.all([
      supabase.from("projects").select("*").order("sort_order"),
      supabase.from("categories").select("*"),
    ]);
    setProjects((p as Project[]) ?? []);
    setCategories((c as Category[]) ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const createProject = async () => {
    if (categories.length === 0) {
      alert("Create a category first.");
      return;
    }
    const { data, error } = await supabase
      .from("projects")
      .insert({
        category_id: categories[0].id,
        name: "Untitled project",
        slug: `untitled-${Date.now()}`,
        published: false,
        sort_order: projects.length,
      })
      .select()
      .single();
    if (!error && data) navigate(`/admin/projects/${data.id}`);
  };

  const togglePublish = async (p: Project) => {
    await supabase.from("projects").update({ published: !p.published }).eq("id", p.id);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this project and all its docs?")) return;
    await supabase.from("projects").delete().eq("id", id);
    load();
  };

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-[24px]">Projects</h1>
        <button onClick={createProject} className="h-9 rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim">
          New project
        </button>
      </div>

      <div className="mt-6 divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface-raised">
        {projects.map((p) => (
          <div key={p.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[14px] font-medium text-text-primary">{p.name}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    p.published ? "bg-brand-teal/10 text-brand-teal" : "bg-text-muted/10 text-text-muted"
                  }`}
                >
                  {p.published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="text-[13px] text-text-muted">
                {categoryName(p.category_id)} / {p.slug}
              </p>
            </div>
            <div className="flex gap-3 text-[13px]">
              <button onClick={() => togglePublish(p)} className="text-text-secondary hover:text-brand-teal">
                {p.published ? "Unpublish" : "Publish"}
              </button>
              <Link to={`/admin/projects/${p.id}`} className="text-text-secondary hover:text-brand-teal">
                Edit
              </Link>
              <Link to={`/admin/projects/${p.id}/docs`} className="text-text-secondary hover:text-brand-teal">
                Docs
              </Link>
              <button onClick={() => remove(p.id)} className="text-text-secondary hover:text-red-400">
                Delete
              </button>
            </div>
          </div>
        ))}
        {projects.length === 0 && <p className="px-4 py-6 text-[14px] text-text-muted">No projects yet.</p>}
      </div>
    </div>
  );
}
