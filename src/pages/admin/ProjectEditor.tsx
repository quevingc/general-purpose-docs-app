import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { slugify } from "@/lib/slugify";
import { uploadImage } from "@/lib/storage";
import { useToast } from "@/context/ToastContext";
import type { Project, Category, ContentType, Kind } from "@/types";
import { KIND_LABELS } from "@/types";
import MarkdownEditor from "@/components/MarkdownEditor";
import RichTextEditor from "@/components/RichTextEditor";
import TagsInput from "@/components/TagsInput";

export default function ProjectEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  // Tracks whether the user has hand-edited the slug — once they have,
  // stop overwriting it when the name changes.
  const slugTouched = useRef(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [{ data: p }, { data: c }] = await Promise.all([
        supabase.from("projects").select("*").eq("id", id).single(),
        supabase.from("categories").select("*").order("sort_order"),
      ]);
      setProject(p as Project);
      setCategories((c as Category[]) ?? []);
      slugTouched.current = false;
    })();
  }, [id]);

  const onNameChange = (name: string) => {
    if (!project) return;
    setProject({ ...project, name, slug: slugTouched.current ? project.slug : slugify(name) });
  };

  const onSlugChange = (rawSlug: string) => {
    if (!project) return;
    slugTouched.current = true;
    setProject({ ...project, slug: slugify(rawSlug) });
  };

  const onPickCover = () => coverInputRef.current?.click();

  const onCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !project) return;
    setUploadingCover(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      setProject({ ...project, cover_image_url: url });
    } catch (err: any) {
      setError(err.message ?? "Upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!project) return;
    setSaving(true);
    setError(null);
    const { error } = await supabase
      .from("projects")
      .update({
        category_id: project.category_id,
        name: project.name,
        slug: project.slug || slugify(project.name),
        tagline: project.tagline,
        description: project.description,
        tags: project.tags ?? [],
        kind: project.kind,
        cover_image_url: project.cover_image_url,
        showcase_content: project.showcase_content,
        showcase_content_type: project.showcase_content_type,
        published: project.published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", project.id);
    setSaving(false);
    if (error) {
      setError(error.message);
      showToast("Couldn't save: " + error.message, "error");
    } else {
      showToast("Project saved");
    }
  };

  if (!project) return <p className="text-[14px] text-text-muted">Loading…</p>;

  const setContentType = (t: ContentType) => setProject({ ...project, showcase_content_type: t });

  return (
    <form onSubmit={save} className="max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-[24px]">Edit project</h1>
        <Link to={`/admin/projects/${project.id}/docs`} className="text-[14px] text-brand-teal hover:underline">
          Manage docs →
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Name</label>
          <input
            required
            value={project.name}
            onChange={(e) => onNameChange(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">
            Slug <span className="text-text-muted font-normal">(auto from name)</span>
          </label>
          <input
            required
            value={project.slug}
            onChange={(e) => onSlugChange(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Category</label>
          <select
            value={project.category_id}
            onChange={(e) => setProject({ ...project, category_id: e.target.value })}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Cover image</label>
          <div className="mt-1 flex gap-2">
            <input
              value={project.cover_image_url ?? ""}
              onChange={(e) => setProject({ ...project, cover_image_url: e.target.value })}
              placeholder="https://…"
              className="h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
            />
            <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={onCoverFileChange} />
            <button
              type="button"
              onClick={onPickCover}
              disabled={uploadingCover}
              className="h-9 shrink-0 rounded-md border border-border-subtle px-3 text-[13px] text-text-secondary hover:text-text-primary hover:border-border-mid disabled:opacity-60"
            >
              {uploadingCover ? "Uploading…" : "Upload"}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-[13px] font-medium text-text-secondary">Tagline</label>
        <input
          value={project.tagline ?? ""}
          onChange={(e) => setProject({ ...project, tagline: e.target.value })}
          className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-raised px-3 text-[14px] outline-none focus:border-border-mid"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-[13px] font-medium text-text-secondary">Type</label>
          <select
            value={project.kind}
            onChange={(e) => setProject({ ...project, kind: e.target.value as Kind })}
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
          <TagsInput value={project.tags ?? []} onChange={(tags) => setProject({ ...project, tags })} />
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-[13px] font-medium text-text-secondary">
          Description <span className="text-text-muted font-normal">(used in search results)</span>
        </label>
        <textarea
          value={project.description ?? ""}
          onChange={(e) => setProject({ ...project, description: e.target.value })}
          rows={2}
          className="mt-1 w-full rounded-md border border-border-subtle bg-surface-raised px-3 py-2 text-[14px] outline-none focus:border-border-mid"
        />
      </div>

      <label className="mt-4 flex items-center gap-2 text-[14px] text-text-secondary">
        <input
          type="checkbox"
          checked={project.published}
          onChange={(e) => setProject({ ...project, published: e.target.checked })}
        />
        Published (visible on the public site)
      </label>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <label className="text-[13px] font-medium text-text-secondary">Showcase content</label>
          <div className="flex gap-1 rounded-md border border-border-subtle p-0.5">
            <button
              type="button"
              onClick={() => setContentType("markdown")}
              className={`rounded px-3 py-1 text-[12px] ${project.showcase_content_type === "markdown" ? "bg-brand-teal/10 text-brand-teal" : "text-text-muted"}`}
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={() => setContentType("richtext")}
              className={`rounded px-3 py-1 text-[12px] ${project.showcase_content_type === "richtext" ? "bg-brand-teal/10 text-brand-teal" : "text-text-muted"}`}
            >
              Rich text
            </button>
          </div>
        </div>

        {project.showcase_content_type === "markdown" ? (
          <MarkdownEditor
            value={project.showcase_content ?? ""}
            onChange={(v) => setProject({ ...project, showcase_content: v })}
          />
        ) : (
          <RichTextEditor
            key={project.id}
            value={project.showcase_content ?? ""}
            onChange={(v) => setProject({ ...project, showcase_content: v })}
          />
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
          onClick={() => navigate("/admin/projects")}
          className="h-9 rounded-md border border-border-subtle px-4 text-[14px] text-text-secondary hover:text-text-primary"
        >
          Back
        </button>
      </div>
    </form>
  );
}
