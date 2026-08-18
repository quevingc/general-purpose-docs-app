import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { globalSearch, GlobalSearchResult } from "@/lib/queries";

function excerpt(text: string, len = 160) {
  const plain = text.replace(/[#*`>_[\]()~-]/g, " ").replace(/\s+/g, " ").trim();
  return plain.length > len ? plain.slice(0, len) + "…" : plain;
}

function resultHref(r: GlobalSearchResult) {
  return r.result_kind === "project"
    ? `/p/${r.category_slug}/${r.project_slug}`
    : `/p/${r.category_slug}/${r.project_slug}/docs/${r.doc_slug}`;
}

export default function SearchResults() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const [results, setResults] = useState<GlobalSearchResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!q) {
      setResults([]);
      return;
    }
    setResults(null);
    globalSearch(q)
      .then(setResults)
      .catch((e) => setError(e.message));
  }, [q]);

  return (
    <main className="mx-auto max-w-[720px] px-6 py-16">
      <p className="mb-2 text-[14px] font-medium text-brand-teal">Search</p>
      <h1>Results for "{q}"</h1>

      {error && <p className="mt-8 text-[14px] text-text-muted">Search failed: {error}</p>}
      {results === null && !error && <p className="mt-8 text-[14px] text-text-muted">Searching…</p>}
      {results?.length === 0 && q && <p className="mt-8 text-[14px] text-text-muted">No pages matched "{q}".</p>}

      <div className="mt-8 space-y-4">
        {results?.map((r) => (
          <Link
            key={`${r.result_kind}-${r.id}`}
            to={resultHref(r)}
            className="block rounded-lg border border-border-subtle bg-surface-raised p-5 hover:border-border-mid transition-colors"
          >
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  r.result_kind === "project" ? "bg-brand-teal/10 text-brand-teal" : "bg-text-muted/10 text-text-muted"
                }`}
              >
                {r.result_kind === "project" ? "Project" : "Doc"}
              </span>
              <p className="text-[13px] text-text-muted">
                {r.category_name} / {r.project_name}
              </p>
            </div>
            <h3 className="mt-1.5 text-[16px] font-semibold text-text-primary">{r.title}</h3>
            {r.snippet && <p className="mt-2 text-[14px] leading-[20px] text-text-secondary">{excerpt(r.snippet)}</p>}
            {r.tags?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {r.tags.map((t) => (
                  <span key={t} className="rounded-full border border-border-subtle px-2 py-0.5 text-[11px] text-text-muted">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </main>
  );
}
