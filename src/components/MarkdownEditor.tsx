import { useRef, useState } from "react";
import DocContent from "@/components/DocContent";
import { uploadImage } from "@/lib/storage";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

export default function MarkdownEditor({ value, onChange }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(value + snippet);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + snippet + value.slice(end);
    onChange(next);
    // restore focus + cursor after the inserted text on next tick
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const onPickImage = () => fileInputRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      const alt = file.name.replace(/\.[^.]+$/, "");
      insertAtCursor(`![${alt}](${url})`);
    } catch (err: any) {
      setError(err.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
        <button
          type="button"
          onClick={onPickImage}
          disabled={uploading}
          className="flex h-8 items-center gap-1.5 rounded-md border border-border-subtle px-3 text-[13px] text-text-secondary hover:text-text-primary hover:border-border-mid disabled:opacity-60"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-5-5L5 21" />
          </svg>
          {uploading ? "Uploading…" : "Insert image"}
        </button>
        {error && <span className="text-[13px] text-red-400">{error}</span>}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="# Write markdown here…"
          spellCheck={false}
          className="min-h-[400px] w-full rounded-lg border border-border-subtle bg-surface-raised p-4 font-mono text-[13px] leading-6 text-text-primary outline-none focus:border-border-mid"
        />
        <div className="min-h-[400px] overflow-y-auto rounded-lg border border-border-subtle bg-surface-base p-4">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-wide text-text-muted">Preview</p>
          <DocContent content={value} contentType="markdown" />
        </div>
      </div>
    </div>
  );
}
