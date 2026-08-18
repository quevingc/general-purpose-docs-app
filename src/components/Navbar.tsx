import { Link, useNavigate } from "react-router-dom";
import { useState, FormEvent } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { useSettings } from "@/context/SettingsContext";

export default function Navbar() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { settings } = useSettings();

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border-subtle bg-surface-base/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1400px] items-center gap-6 px-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.app_title} className="h-6 w-6 rounded-md object-contain" />
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-teal text-[13px] font-semibold text-text-inverse">
              {settings.app_title.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="text-[14px] font-semibold text-text-primary">{settings.app_title}</span>
        </Link>

        <form onSubmit={onSearch} className="flex-1 max-w-md">
          <div className="flex h-8 items-center gap-2 rounded-md border border-border-subtle bg-surface-raised px-3 text-text-muted focus-within:border-border-mid">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search docs…"
              className="w-full bg-transparent text-[13px] text-text-primary placeholder:text-text-muted outline-none"
            />
            <kbd className="hidden sm:inline-block rounded border border-border-subtle px-1.5 py-0.5 text-[11px] font-semibold text-text-muted">
              /
            </kbd>
          </div>
        </form>

        <nav className="ml-auto flex items-center gap-4 text-[14px] text-text-secondary">
          <Link to="/" className="hover:text-text-primary transition-colors">
            Projects
          </Link>
          <Link
            to="/admin"
            aria-label="Admin"
            title="Admin"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:text-text-primary hover:border-border-mid transition-colors"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
