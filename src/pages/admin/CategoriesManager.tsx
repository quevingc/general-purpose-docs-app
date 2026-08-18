import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Category } from "@/types";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("categories").select("*").order("sort_order");
    setCategories((data as Category[]) ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => setEditing({ name: "", slug: "", description: "", sort_order: categories.length });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    const payload = {
      name: editing.name,
      slug: editing.slug || slugify(editing.name ?? ""),
      description: editing.description || null,
      sort_order: editing.sort_order ?? 0,
    };
    const query = editing.id
      ? supabase.from("categories").update(payload).eq("id", editing.id)
      : supabase.from("categories").insert(payload);
    const { error } = await query;
    if (error) setError(error.message);
    else {
      setEditing(null);
      load();
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this category and everything under it?")) return;
    await supabase.from("categories").delete().eq("id", id);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-[24px]">Categories</h1>
        <button
          onClick={startNew}
          className="h-9 rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim"
        >
          New category
        </button>
      </div>

      <div className="mt-6 divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface-raised">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-[14px] font-medium text-text-primary">{c.name}</p>
              <p className="text-[13px] text-text-muted">/{c.slug}</p>
            </div>
            <div className="flex gap-3 text-[13px]">
              <button onClick={() => setEditing(c)} className="text-text-secondary hover:text-brand-teal">
                Edit
              </button>
              <button onClick={() => remove(c.id)} className="text-text-secondary hover:text-red-400">
                Delete
              </button>
            </div>
          </div>
        ))}
        {categories.length === 0 && <p className="px-4 py-6 text-[14px] text-text-muted">No categories yet.</p>}
      </div>

      {editing && (
        <form onSubmit={save} className="mt-6 max-w-lg rounded-lg border border-border-subtle bg-surface-raised p-5">
          <h2 className="text-[16px]">{editing.id ? "Edit category" : "New category"}</h2>

          <label className="mt-4 block text-[13px] font-medium text-text-secondary">Name</label>
          <input
            required
            value={editing.name ?? ""}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
          />

          <label className="mt-3 block text-[13px] font-medium text-text-secondary">Slug (optional, auto-generated)</label>
          <input
            value={editing.slug ?? ""}
            onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
            placeholder={slugify(editing.name ?? "")}
            className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
          />

          <label className="mt-3 block text-[13px] font-medium text-text-secondary">Description</label>
          <textarea
            value={editing.description ?? ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            rows={3}
            className="mt-1 w-full rounded-md border border-border-subtle bg-surface-base px-3 py-2 text-[14px] outline-none focus:border-border-mid"
          />

          {error && <p className="mt-3 text-[13px] text-red-400">{error}</p>}

          <div className="mt-4 flex gap-2">
            <button type="submit" className="h-9 rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim">
              Save
            </button>
            <button type="button" onClick={() => setEditing(null)} className="h-9 rounded-md border border-border-subtle px-4 text-[14px] text-text-secondary hover:text-text-primary">
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
