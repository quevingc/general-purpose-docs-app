import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableHeader from "@tiptap/extension-table-header";
import TableCell from "@tiptap/extension-table-cell";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/storage";

interface Props {
  value: string;
  onChange: (html: string) => void;
}

const buttonClass =
  "rounded-md px-2 py-1 text-[13px] text-text-secondary hover:bg-surface-light-tint/10 hover:text-text-primary data-[active=true]:bg-brand-teal/10 data-[active=true]:text-brand-teal";

export default function RichTextEditor({ value, onChange }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || "<p></p>",
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  const onPickImage = () => fileInputRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editor) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadImage(file);
      editor.chain().focus().setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, "") }).run();
    } catch (err: any) {
      setError(err.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (!editor) return null;

  return (
    <div className="rounded-lg border border-border-subtle bg-surface-raised">
      <div className="flex flex-wrap items-center gap-1 border-b border-border-subtle p-2">
        <button type="button" data-active={editor.isActive("bold")} className={buttonClass} onClick={() => editor.chain().focus().toggleBold().run()}>
          Bold
        </button>
        <button type="button" data-active={editor.isActive("italic")} className={buttonClass} onClick={() => editor.chain().focus().toggleItalic().run()}>
          Italic
        </button>
        <button type="button" data-active={editor.isActive("heading", { level: 2 })} className={buttonClass} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          H2
        </button>
        <button type="button" data-active={editor.isActive("heading", { level: 3 })} className={buttonClass} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          H3
        </button>
        <button type="button" data-active={editor.isActive("bulletList")} className={buttonClass} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          List
        </button>
        <button type="button" data-active={editor.isActive("orderedList")} className={buttonClass} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          1. List
        </button>
        <button type="button" data-active={editor.isActive("codeBlock")} className={buttonClass} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
          Code
        </button>
        <button type="button" data-active={editor.isActive("blockquote")} className={buttonClass} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          Quote
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => {
            const url = window.prompt("Link URL");
            if (url) editor.chain().focus().setLink({ href: url }).run();
          }}
        >
          Link
        </button>

        <span className="mx-1 h-4 w-px bg-border-subtle" />

        <button
          type="button"
          className={buttonClass}
          onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
        >
          Table
        </button>
        {editor.isActive("table") && (
          <>
            <button type="button" className={buttonClass} onClick={() => editor.chain().focus().addColumnAfter().run()}>
              +Col
            </button>
            <button type="button" className={buttonClass} onClick={() => editor.chain().focus().addRowAfter().run()}>
              +Row
            </button>
            <button type="button" className={buttonClass} onClick={() => editor.chain().focus().deleteColumn().run()}>
              −Col
            </button>
            <button type="button" className={buttonClass} onClick={() => editor.chain().focus().deleteRow().run()}>
              −Row
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={() => editor.chain().focus().deleteTable().run()}
            >
              Delete table
            </button>
          </>
        )}

        <span className="mx-1 h-4 w-px bg-border-subtle" />

        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
        <button type="button" className={buttonClass} disabled={uploading} onClick={onPickImage}>
          {uploading ? "Uploading…" : "Image"}
        </button>
        {error && <span className="text-[12px] text-red-400">{error}</span>}
      </div>
      <EditorContent editor={editor} className="doc-prose min-h-[300px] px-4 py-3 [&_.ProseMirror]:outline-none" />
    </div>
  );
}
