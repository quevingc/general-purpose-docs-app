import { supabase } from "@/lib/supabase";

const BUCKET = "doc-images";
const MAX_BYTES = 8 * 1024 * 1024; // 8MB

/** Uploads an image to the public `doc-images` bucket and returns its public URL. */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files can be uploaded.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image is too large (max 8MB).");
  }

  const ext = file.name.split(".").pop() || "png";
  const id = crypto.randomUUID();
  const path = `docs/${id}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });

  if (error) {
    throw new Error(
      error.message.includes("Bucket not found")
        ? "Storage bucket 'doc-images' doesn't exist yet — see README for the one-time Supabase setup step."
        : error.message
    );
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
