import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { slugify } from "@/lib/slugify";
import { useToast } from "@/context/ToastContext";
import type { Doc, ContentType, Kind } from "@/types";
import { KIND_LABELS } from "@/types";
import MarkdownEditor from "@/components/MarkdownEditor";
import RichTextEditor from "@/components/RichTextEditor";
import TagsInput from "@/components/TagsInput";

export default function DocEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [doc, setDoc] = useState<Doc | null>(null);
  const [siblings, setSiblings] = useState<Doc[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Tracks whether the user has hand-edited the slug — once they have,
  // stop overwriting it when the title changes.
  const slugTouched = useRef(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data: d } = await supabase.from("docs").select("*").eq("id", id).single();
      setDoc(d as Doc);
      slugTouched.current = false;
      if (d) {
        const { data: all } = await supabase.from("docs").select("*").eq("project_id", (d as Doc).project_id);
        setSiblings(((all as Doc[]) ?? []).filter((x) => x.id !== id));
      }
    })();
  }, [id]);

  const onTitleChange = (title: string) => {
    if (!doc) return;
    setDoc({ ...doc, title, slug: slugTouched.current ? doc.slug : slugify(title) });
  };

  const onSlugChange = (rawSlug: string) => {
    if (!doc) return;
    slugTouched.current = true;
    setDoc({ ...doc, slug: slugify(rawSlug) });
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!doc) return;
    setSaving(true);
    setError(null);
    const { error } = await supabase
      .from("docs")
      .update({
        title: doc.title,
        slug: doc.slug || slugify(doc.title),
        parent_id: doc.parent_id,
        content: doc.content,
        content_type: doc.content_type,
        description: doc.description,
        tags: doc.tags ?? [],
        kind: doc.kind,
        published: doc.published,
        sort_order: doc.sort_order,
        updated_at: new Date().toISOString(),
      })
      .eq("id", doc.id);
    setSaving(false);
    if (error) {
      setError(error.message);
      showToast("Couldn't save: " + error.message, "error");
    } else {
      showToast("Page saved");
    }
  };

  if (!doc) return <p className="text-[14px] text-text-muted">Loading…</p>;

  const setContentType = (t: ContentType) => setDoc({ ...doc, content_type: t });

  return (
    <form onSubmit={save} className="max-w-3xl">
      <p className="text-[13px] text-text-muted">
        <Link to={`/admin/projects/${doc.project_id}/docs`} className="hover:text-brand-teal">
          ← Back to docs
        </Link>
      </p>
      <h1 className="mt-1 text-[24px]">Edit page</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Title</label>
          <input
            required
            value={doc.title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">
            Slug <span className="text-text-muted font-normal">(auto from title)</span>
          </label>
          <input
            required
            value={doc.slug}
            onChange={(e) => onSlugChange(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Parent page</label>
          <select
            value={doc.parent_id ?? ""}
            onChange={(e) => setDoc({ ...doc, parent_id: e.target.value || null })}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          >
            <option value="">— Top level —</option>
            {siblings.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Order</label>
          <input
            type="number"
            value={doc.sort_order}
            onChange={(e) => setDoc({ ...doc, sort_order: Number(e.target.value) })}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          />
        </div>
      </div>

      <label className="mt-4 flex items-center gap-2 text-[14px] text-text-secondary">
        <input type="checkbox" checked={doc.published} onChange={(e) => setDoc({ ...doc, published: e.target.checked })} />
        Published (visible on the public site)
      </label>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Type</label>
          <select
            value={doc.kind}
            onChange={(e) => setDoc({ ...doc, kind: e.target.value as Kind })}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          >
            {Object.entries(KIND_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Tags</label>
          <TagsInput value={doc.tags ?? []} onChange={(tags) => setDoc({ ...doc, tags })} />
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-[13px] font-medium text-text-secondary">
          Description <span className="text-text-muted font-normal">(used in search results)</span>
        </label>
        <textarea
          value={doc.description ?? ""}
          onChange={(e) => setDoc({ ...doc, description: e.target.value })}
          rows={2}
          className="mt-1 w-full rounded-md border border-border-subtle bg-surface-raised px-3 py-2 text-[14px] outline-none focus:border-border-mid"
        />
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <label className="text-[13px] font-medium text-text-secondary">Content</label>
          <div className="flex gap-1 rounded-md border border-border-subtle p-0.5">
            <button
              type="button"
              onClick={() => setContentType("markdown")}
              className={`rounded px-3 py-1 text-[12px] ${doc.content_type === "markdown" ? "bg-brand-teal/10 text-brand-teal" : "text-text-muted"}`}
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={() => setContentType("richtext")}
              className={`rounded px-3 py-1 text-[12px] ${doc.content_type === "richtext" ? "bg-brand-teal/10 text-brand-teal" : "text-text-muted"}`}
            >
              Rich text
            </button>
          </div>
        </div>

        {doc.content_type === "markdown" ? (
          <MarkdownEditor value={doc.content ?? ""} onChange={(v) => setDoc({ ...doc, content: v })} />
        ) : (
          <RichTextEditor key={doc.id} value={doc.content ?? ""} onChange={(v) => setDoc({ ...doc, content: v })} />
        )}
      </div>

      {error && <p className="mt-4 text-[13px] text-red-400">{error}</p>}

      <div className="mt-6 flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="h-9 rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => navigate(`/admin/projects/${doc.project_id}/docs`)}
          className="h-9 rounded-md border border-border-subtle px-4 text-[14px] text-text-secondary hover:text-text-primary"
        >
          Back
        </button>
      </div>
    </form>
  );
}
