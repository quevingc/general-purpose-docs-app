import { createClient } from "@supabase/supabase-js";
import { getActiveSupabaseConfig } from "@/lib/supabaseOverride";

const { url, anonKey } = getActiveSupabaseConfig();

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    "Missing Supabase URL/anon key. Copy .env.example to .env and fill in your Supabase project credentials, or set them from Admin → Settings once you're connected."
  );
}

export const supabase = createClient(url, anonKey);
