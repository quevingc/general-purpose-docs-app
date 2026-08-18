import { FormEvent, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { uploadImage } from "@/lib/storage";
import { useToast } from "@/context/ToastContext";
import { useSettings, FONT_OPTIONS } from "@/context/SettingsContext";
import {
  getActiveSupabaseConfig,
  setSupabaseOverride,
  clearSupabaseOverride,
  buildEnvSnippet,
  getSupabaseOverride,
} from "@/lib/supabaseOverride";
import type { FontSizeScale, ThemeName, FooterLink, FooterLinkCategory, HomeContent } from "@/types";
import { FOOTER_LINK_CATEGORY_LABELS } from "@/types";

const CATEGORY_OPTIONS = Object.entries(FOOTER_LINK_CATEGORY_LABELS) as [FooterLinkCategory, string][];

function newLinkId() {
  return typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export default function Settings() {
  const { settings, refresh } = useSettings();
  const { showToast } = useToast();

  // ---- Branding / theme form state ----
  const [appTitle, setAppTitle] = useState(settings.app_title);
  const [logoUrl, setLogoUrl] = useState(settings.logo_url ?? "");
  const [accentColor, setAccentColor] = useState(settings.accent_color);
  const [fontFamily, setFontFamily] = useState(settings.font_family);
  const [fontSizeScale, setFontSizeScale] = useState<FontSizeScale>(settings.font_size_scale);
  const [defaultTheme, setDefaultTheme] = useState<ThemeName>(settings.default_theme);
  const [links, setLinks] = useState<FooterLink[]>(settings.links);
  const [homeContent, setHomeContent] = useState<HomeContent>(settings.home_content);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAppTitle(settings.app_title);
    setLogoUrl(settings.logo_url ?? "");
    setAccentColor(settings.accent_color);
    setFontFamily(settings.font_family);
    setFontSizeScale(settings.font_size_scale);
    setDefaultTheme(settings.default_theme);
    setLinks(settings.links);
    setHomeContent(settings.home_content);
  }, [settings]);

  const onPickLogo = () => logoInputRef.current?.click();

  const onLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadImage(file);
      setLogoUrl(url);
    } catch (err: any) {
      showToast(err.message ?? "Logo upload failed", "error");
    } finally {
      setUploadingLogo(false);
    }
  };

  // ---- Footer links ----
  const addLink = () => {
    setLinks((prev) => [...prev, { id: newLinkId(), category: "website", value: "" }]);
  };
  const updateLink = (id: string, patch: Partial<FooterLink>) => {
    setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };
  const removeLink = (id: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };
  const moveLink = (id: string, dir: -1 | 1) => {
    setLinks((prev) => {
      const i = prev.findIndex((l) => l.id === id);
      const j = i + dir;
      if (i === -1 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const saveBranding = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cleanLinks = links.filter((l) => l.value.trim() !== "");
    const { error } = await supabase
      .from("app_settings")
      .update({
        app_title: appTitle,
        logo_url: logoUrl || null,
        accent_color: accentColor,
        font_family: fontFamily,
        font_size_scale: fontSizeScale,
        default_theme: defaultTheme,
        links: cleanLinks,
        home_content: homeContent,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    setSaving(false);
    if (error) {
      showToast("Couldn't save: " + error.message, "error");
    } else {
      showToast("Settings saved");
      refresh();
    }
  };

  // ---- Supabase connection override ----
  const active = getActiveSupabaseConfig();
  const [supaUrl, setSupaUrl] = useState(active.url);
  const [supaKey, setSupaKey] = useState(active.anonKey);
  const hasOverride = !!getSupabaseOverride();

  const saveConnection = () => {
    if (!supaUrl || !supaKey) {
      showToast("URL and anon key are both required", "error");
      return;
    }
    setSupabaseOverride({ url: supaUrl, anonKey: supaKey });
    showToast("Connection saved — reloading…");
    setTimeout(() => window.location.reload(), 600);
  };

  const resetConnection = () => {
    clearSupabaseOverride();
    showToast("Reverted to .env connection — reloading…");
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-[24px]">Settings</h1>

      {/* Branding & theme */}
      <form onSubmit={saveBranding} className="mt-6 rounded-lg border border-border-subtle bg-surface-raised p-5">
        <h2 className="text-[16px] font-semibold">Branding & theme</h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-text-secondary">App title</label>
            <input
              value={appTitle}
              onChange={(e) => setAppTitle(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Logo</label>
            <div className="mt-1 flex gap-2">
              <input
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://…"
                className="h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
              />
              <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={onLogoFileChange} />
              <button
                type="button"
                onClick={onPickLogo}
                disabled={uploadingLogo}
                className="h-9 shrink-0 rounded-md border border-border-subtle px-3 text-[13px] text-text-secondary hover:text-text-primary hover:border-border-mid disabled:opacity-60"
              >
                {uploadingLogo ? "Uploading…" : "Upload"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Accent color</label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-md border border-border-subtle bg-surface-base p-1"
              />
              <input
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Default theme</label>
            <select
              value={defaultTheme}
              onChange={(e) => setDefaultTheme(e.target.value as ThemeName)}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
            <p className="mt-1 text-[12px] text-text-muted">Visitors who've already picked a theme keep their choice.</p>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Font</label>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Reading font size</label>
            <select
              value={fontSizeScale}
              onChange={(e) => setFontSizeScale(e.target.value as FontSizeScale)}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            >
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
            </select>
          </div>
        </div>

        {/* Homepage hero */}
        <h3 className="mt-6 text-[14px] font-semibold text-text-primary">Homepage hero text</h3>
        <div className="mt-3 grid grid-cols-1 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Eyebrow</label>
            <input
              value={homeContent.eyebrow}
              onChange={(e) => setHomeContent({ ...homeContent, eyebrow: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Headline</label>
            <input
              value={homeContent.title}
              onChange={(e) => setHomeContent({ ...homeContent, title: e.target.value })}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Subtitle</label>
            <textarea
              value={homeContent.subtitle}
              onChange={(e) => setHomeContent({ ...homeContent, subtitle: e.target.value })}
              rows={2}
              className="mt-1 w-full rounded-md border border-border-subtle bg-surface-base px-3 py-2 text-[14px] outline-none focus:border-border-mid"
            />
          </div>
        </div>

        {/* Footer links */}
        <h3 className="mt-6 text-[14px] font-semibold text-text-primary">Footer links</h3>
        <p className="mt-1 text-[12px] text-text-muted">
          Add as many as you like. For "Email," enter a bare address (e.g. <code>you@example.com</code>) — it's shown
          as a copy-to-clipboard button instead of a link. Everything else takes a full URL.
        </p>

        <div className="mt-3 space-y-2">
          {links.map((link, i) => (
            <div key={link.id} className="flex items-center gap-2">
              <select
                value={link.category}
                onChange={(e) => updateLink(link.id, { category: e.target.value as FooterLinkCategory })}
                className="h-9 w-36 shrink-0 rounded-md border border-border-subtle bg-surface-base px-2 text-[13px] outline-none focus:border-border-mid"
              >
                {CATEGORY_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                value={link.value}
                onChange={(e) => updateLink(link.id, { value: e.target.value })}
                placeholder={link.category === "email" ? "you@example.com" : "https://…"}
                className="h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[13px] outline-none focus:border-border-mid"
              />
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => moveLink(link.id, -1)}
                  disabled={i === 0}
                  aria-label="Move up"
                  className="flex h-9 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:text-text-primary disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveLink(link.id, 1)}
                  disabled={i === links.length - 1}
                  aria-label="Move down"
                  className="flex h-9 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:text-text-primary disabled:opacity-30"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => removeLink(link.id)}
                  aria-label="Remove link"
                  className="flex h-9 w-8 items-center justify-center rounded-md border border-border-subtle text-text-secondary hover:text-red-400"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addLink}
          className="mt-3 h-9 rounded-md border border-border-subtle px-3 text-[13px] text-text-secondary hover:text-text-primary hover:border-border-mid"
        >
          + Add link
        </button>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 flex h-9 rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </form>

      {/* Supabase connection */}
      <div className="mt-6 rounded-lg border border-border-subtle bg-surface-raised p-5">
        <h2 className="text-[16px] font-semibold">Supabase connection</h2>
        <p className="mt-1 text-[13px] text-text-secondary">
          Points this device at a different Supabase project. Takes effect immediately on this device and
          survives reloads; to make it permanent on every device, copy the snippet below into your host's
          environment variables and redeploy.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4">
          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Project URL</label>
            <input
              value={supaUrl}
              onChange={(e) => setSupaUrl(e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-text-secondary">Anon public key</label>
            <input
              value={supaKey}
              onChange={(e) => setSupaKey(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border-subtle bg-surface-base px-3 text-[14px] outline-none focus:border-border-mid"
            />
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={saveConnection}
            className="h-9 rounded-md bg-brand-teal px-4 text-[14px] font-semibold text-text-inverse hover:bg-brand-teal-dim"
          >
            Save & reconnect
          </button>
          {hasOverride && (
            <button
              type="button"
              onClick={resetConnection}
              className="h-9 rounded-md border border-border-subtle px-4 text-[14px] text-text-secondary hover:text-text-primary"
            >
              Revert to .env
            </button>
          )}
        </div>

        <div className="mt-4">
          <p className="mb-1 text-[12px] font-medium text-text-muted">
            .env snippet — paste into your host's environment variables to make this permanent everywhere:
          </p>
          <pre className="overflow-x-auto rounded-md border border-border-subtle bg-surface-base p-3 text-[12px] text-text-secondary">
            {buildEnvSnippet({ url: supaUrl, anonKey: supaKey })}
          </pre>
        </div>
      </div>
    </div>
  );
}
