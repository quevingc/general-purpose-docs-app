import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { buildDocTree } from "@/types";
import type { Doc, DocNode, Project } from "@/types";

function Row({ node, depth, onDelete }: { node: DocNode; depth: number; onDelete: (id: string) => void }) {
  return (
    <>
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-2.5 last:border-b-0" style={{ paddingLeft: 16 + depth * 20 }}>
        <div className="flex items-center gap-2">
          <span className="text-[14px] text-text-primary">{node.title}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
              node.published ? "bg-brand-teal/10 text-brand-teal" : "bg-text-muted/10 text-text-muted"
            }`}
          >
            {node.published ? "Published" : "Draft"}
          </span>
        </div>
        <div className="flex gap-3 text-[13px]">
          <Link to={`/admin/docs/${node.id}`} className="text-text-secondary hover:text-brand-teal">
            Edit
          </Link>
          <button onClick={() => onDelete(node.id)} className="text-text-secondary hover:text-red-400">
            Delete
          </button>
        </div>
      </div>
      {node.children.map((c) => (
        <Row key={c.id} node={c} depth={depth + 1} onDelete={onDelete} />
      ))}
    </>
  );
}

export default function DocsManager() {
  const { id } = useParams(); // project id
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);

  const load = async () => {
    if (!id) return;
    const [{ data: p }, { data: d }] = await Promise.all([
      supabase.from("projects").select("*").eq("id", id).single(),
      supabase.from("docs").select("*").eq("project_id", id).order("sort_order"),
    ]);
    setProject(p as Project);
    setDocs((d as Doc[]) ?? []);
  };

  useEffect(() => {
    load();
  }, [id]);

  const createDoc = async () => {
    if (!id) return;
    const { data, error } = await supabase
      .from("docs")
      .insert({
        project_id: id,
        title: "Untitled page",
        slug: `untitled-${Date.now()}`,
        content: "",
        content_type: "markdown",
        published: false,
        sort_order: docs.length,
      })
      .select()
      .single();
    if (!error && data) navigate(`/admin/docs/${data.id}`);
  };

  const remove = async (docId: string) => {
    if (!confirm("Delete this page and its sub-pages?")) return;
    await supabase.from("docs").delete().eq("id", docId);
    load();
  };

  if (!project) return <p className="text-[14px] text-text-muted">Loading…</p>;

  const tree = buildDocTree(docs);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[13px] text-text-muted">
            <Link to="/admin/projects" className="hover:text-brand-teal">
              Projects
            </Link>{" "}
            / {project.name}
          </p>
          <h1 className="text-[24px]">Docs</h1>
        </div>
        <button onClick={createDoc} className="h-9 rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim">
          New page
        </button>
      </div>

      <div className="mt-6 rounded-lg border border-border-subtle bg-surface-raised">
        {tree.length === 0 ? (
          <p className="px-4 py-6 text-[14px] text-text-muted">No pages yet. Create the first one.</p>
        ) : (
          tree.map((n) => <Row key={n.id} node={n} depth={0} onDelete={remove} />)
        )}
      </div>
    </div>
  );
}
