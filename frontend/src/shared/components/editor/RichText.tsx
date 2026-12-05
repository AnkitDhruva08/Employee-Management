import React, { useEffect } from "react";
import DOMPurify from "dompurify";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { Bold, Code, Heading2, Italic, List, ListOrdered, Quote, Underline as UnderlineIcon } from "lucide-react";

/** Render stored rich text safely. */
export const RichTextView: React.FC<{ html?: string | null; empty?: string; className?: string }> = ({ html, empty, className = "" }) => {
  const clean = DOMPurify.sanitize(html || "");
  if (!clean.replace(/<[^>]*>/g, "").trim()) return <p className="text-sm italic text-ink-400">{empty ?? "Nothing here yet."}</p>;
  return <div className={`rich-text ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
};

interface EditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  minHeight?: number;
}

export const RichTextEditor: React.FC<EditorProps> = ({ value, onChange, placeholder = "Add a description…", autoFocus, minHeight = 120 }) => {
  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: value || "",
    autofocus: autoFocus ? "end" : false,
    editorProps: {
      attributes: { class: "rich-text outline-none px-3 py-2.5", "data-placeholder": placeholder, style: `min-height:${minHeight}px` },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });

  useEffect(() => {
    if (editor && value === "" && !editor.isEmpty) editor.commands.clearContent();
  }, [value, editor]);

  if (!editor) return null;
  const btn = (active: boolean) =>
    `p-1.5 rounded-md transition ${active ? "bg-brand-100 text-brand-700" : "text-ink-500 hover:bg-ink-100 hover:text-ink-800"}`;
  const tools: [React.ElementType, () => void, boolean, string][] = [
    [Heading2, () => editor.chain().focus().toggleHeading({ level: 3 }).run(), editor.isActive("heading"), "Heading"],
    [Bold, () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"), "Bold"],
    [Italic, () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"), "Italic"],
    [UnderlineIcon, () => editor.chain().focus().toggleUnderline().run(), editor.isActive("underline"), "Underline"],
    [List, () => editor.chain().focus().toggleBulletList().run(), editor.isActive("bulletList"), "Bullet list"],
    [ListOrdered, () => editor.chain().focus().toggleOrderedList().run(), editor.isActive("orderedList"), "Numbered list"],
    [Quote, () => editor.chain().focus().toggleBlockquote().run(), editor.isActive("blockquote"), "Quote"],
    [Code, () => editor.chain().focus().toggleCodeBlock().run(), editor.isActive("codeBlock"), "Code block"],
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-ink-200 bg-white focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/10">
      <div className="flex flex-wrap gap-0.5 border-b border-ink-100 bg-ink-50/60 px-2 py-1">
        {tools.map(([Icon, run, active, title]) => (
          <button key={title} type="button" title={title} onClick={run} className={btn(active)}>
            <Icon className="h-4 w-4" />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};
