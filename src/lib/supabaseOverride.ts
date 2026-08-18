const STORAGE_KEY = "supabase-connection-override";

export interface SupabaseOverride {
  url: string;
  anonKey: string;
}

export function getSupabaseOverride(): SupabaseOverride | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.url && parsed?.anonKey) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function setSupabaseOverride(override: SupabaseOverride) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(override));
}

export function clearSupabaseOverride() {
  localStorage.removeItem(STORAGE_KEY);
}

/** The values actually in effect right now: override if set, else build-time .env values. */
export function getActiveSupabaseConfig(): SupabaseOverride {
  const override = getSupabaseOverride();
  return {
    url: override?.url || (import.meta.env.VITE_SUPABASE_URL as string) || "",
    anonKey: override?.anonKey || (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || "",
  };
}

/** A ready-to-paste .env block so a device-local override can be made permanent via redeploy. */
export function buildEnvSnippet(config: SupabaseOverride): string {
  return `VITE_SUPABASE_URL=${config.url}\nVITE_SUPABASE_ANON_KEY=${config.anonKey}`;
}
