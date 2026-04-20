import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import Underline from "@tiptap/extension-underline";
import { useEffect } from "react";
import { isRichTextEmpty } from "@/utils/richText";

interface RichTextFieldProps {
  label?: string;
  id?: string;
  value: string;
  onValueChange?: (value: string) => void;
  error?: string;
  /** Przybliżona wysokość jak atrybut rows w textarea (domyślnie 6). */
  rows?: number;
  disabled?: boolean;
  containerClassName?: string;
}

function htmlEquivalent(a: string, b: string) {
  if (a === b) {
    return true;
  }
  return isRichTextEmpty(a) && isRichTextEmpty(b);
}

export default function RichTextField({
  label,
  id,
  value,
  onValueChange,
  error,
  rows = 6,
  disabled = false,
  containerClassName,
}: RichTextFieldProps) {
  const minHeightPx = Math.round(rows * 1.35 * 16 + 24);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
        codeBlock: false,
      }),
      Underline,
      Highlight.configure({
        multicolor: false,
      }),
    ],
    content: value || "",
    editable: !disabled,
    editorProps: {
      attributes: {
        class: ["rich-text-prose", error ? "field-control-error" : ""].filter(Boolean).join(" "),
        ...(id ? { id } : {}),
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor: ed }) => {
      onValueChange?.(ed.getHTML());
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    editor.setEditable(!disabled);
  }, [disabled, editor]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }
    const incoming = value || "";
    const current = editor.getHTML();
    if (htmlEquivalent(current, incoming)) {
      return;
    }
    editor.commands.setContent(incoming === "" ? "<p></p>" : incoming, { emitUpdate: false });
  }, [value, editor]);

  const editorShell = (
    <div
      className={["rich-text-editor-shell", error ? "rich-text-editor-shell-error" : ""]
        .filter(Boolean)
        .join(" ")}
      style={{ minHeight: `${minHeightPx}px` }}
    >
      <div className="rich-text-toolbar" role="toolbar" aria-label="Formatowanie tekstu">
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("heading", { level: 1 }) ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Nagłówek H1"
          aria-pressed={editor?.isActive("heading", { level: 1 }) ?? false}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          H1
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("heading", { level: 2 }) ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Nagłówek H2"
          aria-pressed={editor?.isActive("heading", { level: 2 }) ?? false}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("heading", { level: 3 }) ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Nagłówek H3"
          aria-pressed={editor?.isActive("heading", { level: 3 }) ?? false}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("heading", { level: 4 }) ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Nagłówek H4"
          aria-pressed={editor?.isActive("heading", { level: 4 }) ?? false}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 4 }).run()}
        >
          H4
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("paragraph") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Tekst zwykły"
          aria-pressed={editor?.isActive("paragraph") ?? false}
          onClick={() => editor?.chain().focus().setParagraph().run()}
        >
          Tekst
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("bold") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Pogrubienie"
          aria-pressed={editor?.isActive("bold") ?? false}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          B
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("underline") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Podkreślenie"
          aria-pressed={editor?.isActive("underline") ?? false}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
        >
          U
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("italic") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Kursywa"
          aria-pressed={editor?.isActive("italic") ?? false}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          I
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("strike") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Przekreślenie"
          aria-pressed={editor?.isActive("strike") ?? false}
          onClick={() => editor?.chain().focus().toggleStrike().run()}
        >
          S
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("highlight") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Podświetlenie"
          aria-pressed={editor?.isActive("highlight") ?? false}
          onClick={() => editor?.chain().focus().toggleHighlight().run()}
        >
          HL
        </button>
        <span className="rich-text-toolbar-sep" aria-hidden="true" />
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("bulletList") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Lista wypunktowana"
          aria-pressed={editor?.isActive("bulletList") ?? false}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          Lista
        </button>
        <button
          type="button"
          className={`rich-text-toolbar-button ${editor?.isActive("orderedList") ? "is-active" : ""}`}
          disabled={disabled || !editor}
          title="Lista numerowana"
          aria-pressed={editor?.isActive("orderedList") ?? false}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          1.
        </button>
        <span className="rich-text-toolbar-sep" aria-hidden="true" />
        <button
          type="button"
          className="rich-text-toolbar-button"
          disabled={disabled || !editor}
          title="Cofnij"
          onClick={() => editor?.chain().focus().undo().run()}
        >
          Cofnij
        </button>
        <button
          type="button"
          className="rich-text-toolbar-button"
          disabled={disabled || !editor}
          title="Ponów"
          onClick={() => editor?.chain().focus().redo().run()}
        >
          Ponów
        </button>
      </div>
      <EditorContent editor={editor} className="rich-text-editor-content" />
    </div>
  );

  const classes = ["field", error ? "field-has-error" : "", containerClassName]
    .filter(Boolean)
    .join(" ");

  if (!label) {
    return (
      <div className={classes}>
        {editorShell}
        {error ? <span className="field-error">{error}</span> : null}
      </div>
    );
  }

  return (
    <div className={classes}>
      <label htmlFor={id}>{label}</label>
      {editorShell}
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  );
}
