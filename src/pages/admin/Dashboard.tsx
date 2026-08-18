import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";

export default function Dashboard() {
  const [counts, setCounts] = useState<{ categories: number; projects: number; docs: number } | null>(null);

  useEffect(() => {
    (async () => {
      const [{ count: categories }, { count: projects }, { count: docs }] = await Promise.all([
        supabase.from("categories").select("*", { count: "exact", head: true }),
        supabase.from("projects").select("*", { count: "exact", head: true }),
        supabase.from("docs").select("*", { count: "exact", head: true }),
      ]);
      setCounts({ categories: categories ?? 0, projects: projects ?? 0, docs: docs ?? 0 });
    })();
  }, []);

  const cards = [
    { label: "Categories", value: counts?.categories, to: "/admin/categories" },
    { label: "Projects", value: counts?.projects, to: "/admin/projects" },
    { label: "Doc pages", value: counts?.docs, to: "/admin/projects" },
  ];

  return (
    <div>
      <h1 className="text-[24px]">Dashboard</h1>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="rounded-lg border border-border-subtle bg-surface-raised p-5 hover:border-border-mid transition-colors"
          >
            <p className="text-[13px] text-text-muted">{c.label}</p>
            <p className="mt-2 text-[28px] font-semibold text-text-primary">{c.value ?? "—"}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-lg border border-border-subtle bg-surface-raised p-5 text-[14px] text-text-secondary">
        <p className="font-semibold text-text-primary">Getting started</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>
            Create a <Link to="/admin/categories" className="text-brand-teal hover:underline">category</Link> (e.g. "Open Source", "Client Work").
          </li>
          <li>
            Add a <Link to="/admin/projects" className="text-brand-teal hover:underline">project</Link> under it, and publish its showcase page.
          </li>
          <li>Open the project to add doc pages and build out its documentation tree.</li>
        </ol>
      </div>
    </div>
  );
}
