import { useState, KeyboardEvent } from "react";

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
}

export default function TagsInput({ value, onChange }: Props) {
  const [draft, setDraft] = useState("");

  const commit = () => {
    const t = draft.trim().toLowerCase();
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="mt-1 flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-border-subtle bg-surface-raised px-2 py-1.5 focus-within:border-border-mid">
      {value.map((tag) => (
        <span
          key={tag}
          className="flex items-center gap-1 rounded-full bg-brand-teal/10 px-2 py-0.5 text-[12px] text-brand-teal"
        >
          {tag}
          <button
            type="button"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            className="text-brand-teal/70 hover:text-brand-teal"
            aria-label={`Remove tag ${tag}`}
          >
            ×
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
        placeholder={value.length === 0 ? "Add tags…" : ""}
        className="min-w-[80px] flex-1 bg-transparent text-[13px] text-text-primary placeholder:text-text-muted outline-none"
      />
    </div>
  );
}
