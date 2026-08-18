import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import type { AppSettings } from "@/types";
import { normalizeFooterLinks } from "@/types";

const DEFAULTS: AppSettings = {
  id: 1,
  app_title: "Docs",
  logo_url: null,
  accent_color: "#1ebca1",
  font_family: "Inter",
  font_size_scale: "md",
  default_theme: "dark",
  links: [],
  home_content: {
    eyebrow: "Projects & documentation",
    title: "Everything I build, written down.",
    subtitle: "Browse projects by category, read the docs, or see how each one came together.",
  },
  updated_at: new Date().toISOString(),
};

const FONT_STACKS: Record<string, string> = {
  Inter: `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`,
  "System UI": `-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif`,
  Georgia: `Georgia, "Times New Roman", serif`,
  "JetBrains Mono": `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace`,
};

const FONT_SIZE_PX: Record<AppSettings["font_size_scale"], string> = {
  sm: "15px",
  md: "16px",
  lg: "18px",
};

function darken(hex: string, amount = 0.15): string {
  const m = hex.replace("#", "");
  const num = parseInt(m.length === 3 ? m.split("").map((c) => c + c).join("") : m, 16);
  const r = Math.max(0, Math.floor(((num >> 16) & 0xff) * (1 - amount)));
  const g = Math.max(0, Math.floor(((num >> 8) & 0xff) * (1 - amount)));
  const b = Math.max(0, Math.floor((num & 0xff) * (1 - amount)));
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function applySettings(settings: AppSettings) {
  const root = document.documentElement;
  root.style.setProperty("--brand-teal", settings.accent_color);
  root.style.setProperty("--brand-teal-dim", darken(settings.accent_color));
  root.style.setProperty("--font-sans", FONT_STACKS[settings.font_family] ?? FONT_STACKS.Inter);
  root.style.fontSize = FONT_SIZE_PX[settings.font_size_scale] ?? FONT_SIZE_PX.md;
  document.title = settings.app_title;

  // Only apply the default theme if the visitor hasn't chosen one on this device yet.
  if (!localStorage.getItem("theme")) {
    root.setAttribute("data-theme", settings.default_theme);
  }
}

interface SettingsState {
  settings: AppSettings;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsState | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data, error } = await supabase.from("app_settings").select("*").eq("id", 1).single();
    if (!error && data) {
      const merged: AppSettings = {
        ...DEFAULTS,
        ...data,
        links: normalizeFooterLinks(data.links),
        home_content: { ...DEFAULTS.home_content, ...(data.home_content ?? {}) },
      };
      setSettings(merged);
      applySettings(merged);
    } else {
      applySettings(DEFAULTS);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refresh }}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

export const FONT_OPTIONS = Object.keys(FONT_STACKS);
