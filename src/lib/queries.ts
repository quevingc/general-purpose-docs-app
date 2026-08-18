import { supabase } from "@/lib/supabase";
import type { Category, Project, Doc } from "@/types";

export async function getCategoriesWithProjects() {
  const { data: categories, error: catErr } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (catErr) throw catErr;

  const { data: projects, error: projErr } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (projErr) throw projErr;

  return (categories as Category[]).map((c) => ({
    category: c,
    projects: (projects as Project[]).filter((p) => p.category_id === c.id),
  }));
}

export async function getCategoryBySlug(slug: string) {
  const { data, error } = await supabase.from("categories").select("*").eq("slug", slug).single();
  if (error) throw error;
  return data as Category;
}

export async function getProjectsForCategory(categoryId: string) {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("category_id", categoryId)
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data as Project[];
}

export async function getProjectBySlug(categorySlug: string, projectSlug: string) {
  const category = await getCategoryBySlug(categorySlug);
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("category_id", category.id)
    .eq("slug", projectSlug)
    .single();
  if (error) throw error;
  return { category, project: data as Project };
}

export async function getDocsForProject(projectId: string, includeUnpublished = false) {
  let query = supabase.from("docs").select("*").eq("project_id", projectId).order("sort_order", { ascending: true });
  if (!includeUnpublished) query = query.eq("published", true);
  const { data, error } = await query;
  if (error) throw error;
  return data as Doc[];
}

export async function getDocBySlug(projectId: string, slug: string) {
  const { data, error } = await supabase
    .from("docs")
    .select("*")
    .eq("project_id", projectId)
    .eq("slug", slug)
    .single();
  if (error) throw error;
  return data as Doc;
}

export interface GlobalSearchResult {
  result_kind: "doc" | "project";
  id: string;
  title: string;
  snippet: string | null;
  tags: string[];
  category_slug: string;
  category_name: string;
  project_slug: string;
  project_name: string;
  doc_slug: string | null;
  rank: number;
}

/** Fuzzy + full-text search across published projects and docs (see supabase/migrations for the RPC). */
export async function globalSearch(query: string) {
  const { data, error } = await supabase.rpc("global_search", { search_query: query, match_limit: 20 });
  if (error) throw error;
  return (data ?? []) as GlobalSearchResult[];
}
