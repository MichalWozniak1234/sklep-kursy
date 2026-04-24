import { EditorContent, useEditor } from "@tiptap/react";
import Highlight from "@tiptap/extension-highlight";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useState } from "react";
import { isRichTextEmpty } from "@/utils/richText";

export interface RichTextQuickAction {
  label: string;
  emoji?: string;
  title?: string;
  content: string;
}

interface RichTextFieldProps {
  label?: string;
  id?: string;
  value: string;
  onValueChange?: (value: string) => void;
  error?: string;
  rows?: number;
  disabled?: boolean;
  containerClassName?: string;
  helperTitle?: string;
  helperText?: string;
  quickActions?: RichTextQuickAction[];
  variant?: "default" | "notes";
  toolbarPosition?: "top" | "bottom";
  emojiOptions?: string[];
}

interface ToolbarAction {
  key: string;
  label: string;
  title: string;
  isActive: boolean;
  onClick: () => void;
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
  helperTitle,
  helperText,
  quickActions = [],
  variant = "default",
  toolbarPosition = "top",
  emojiOptions = [],
}: RichTextFieldProps) {
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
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
    onUpdate: ({ editor: activeEditor }) => {
      onValueChange?.(activeEditor.getHTML());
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

  const insertContent = (content: string) => {
    editor?.chain().focus().insertContent(content).run();
  };

  const insertEmoji = (emoji: string) => {
    editor?.chain().focus().insertContent(emoji).run();
    setIsEmojiOpen(false);
  };

  const showHelper = Boolean(helperTitle || helperText);
  const showQuickActions = quickActions.length > 0;
  const showEmojiButton = emojiOptions.length > 0;
  const isNotesVariant = variant === "notes";
  const isBottomToolbar = toolbarPosition === "bottom";

  const formattingActions: ToolbarAction[] = [
    {
      key: "bold",
      label: "B",
      title: "Pogrubienie",
      isActive: editor?.isActive("bold") ?? false,
      onClick: () => editor?.chain().focus().toggleBold().run(),
    },
    {
      key: "italic",
      label: "I",
      title: "Kursywa",
      isActive: editor?.isActive("italic") ?? false,
      onClick: () => editor?.chain().focus().toggleItalic().run(),
    },
    {
      key: "underline",
      label: "U",
      title: "Podkreślenie",
      isActive: editor?.isActive("underline") ?? false,
      onClick: () => editor?.chain().focus().toggleUnderline().run(),
    },
    {
      key: "bulletList",
      label: "•",
      title: "Lista wypunktowana",
      isActive: editor?.isActive("bulletList") ?? false,
      onClick: () => editor?.chain().focus().toggleBulletList().run(),
    },
    {
      key: "orderedList",
      label: "1.",
      title: "Lista numerowana",
      isActive: editor?.isActive("orderedList") ?? false,
      onClick: () => editor?.chain().focus().toggleOrderedList().run(),
    },
    {
      key: "heading",
      label: "H",
      title: "Nagłówek",
      isActive: editor?.isActive("heading", { level: 3 }) ?? false,
      onClick: () => editor?.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      key: "highlight",
      label: "A",
      title: "Podświetlenie",
      isActive: editor?.isActive("highlight") ?? false,
      onClick: () => editor?.chain().focus().toggleHighlight().run(),
    },
  ];

  const toolbar = (
    <div
      className={[
        "rich-text-toolbar",
        isNotesVariant ? "rich-text-toolbar-notes" : "",
        isBottomToolbar ? "rich-text-toolbar-bottom" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="toolbar"
      aria-label="Formatowanie tekstu"
    >
      {formattingActions.map((action) => (
        <button
          key={action.key}
          type="button"
          className={[
            "rich-text-toolbar-button",
            action.isActive ? "is-active" : "",
            action.key === "underline" ? "toolbar-button-underlined" : "",
            action.key === "italic" ? "toolbar-button-italic" : "",
            action.key === "bold" ? "toolbar-button-bold" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          disabled={disabled || !editor}
          title={action.title}
          aria-pressed={action.isActive}
          onClick={action.onClick}
        >
          {action.label}
        </button>
      ))}

      {showEmojiButton ? (
        <>
          <span className="rich-text-toolbar-sep" aria-hidden="true" />
          <button
            type="button"
            className={`rich-text-toolbar-button ${isEmojiOpen ? "is-active" : ""}`}
            disabled={disabled || !editor}
            title="Wstaw emotkę"
            aria-pressed={isEmojiOpen}
            onClick={() => setIsEmojiOpen((current) => !current)}
          >
            😊
          </button>
        </>
      ) : null}

      <span className="rich-text-toolbar-spacer" />

      <button
        type="button"
        className="rich-text-toolbar-button"
        disabled={disabled || !editor}
        title="Cofnij"
        onClick={() => editor?.chain().focus().undo().run()}
      >
        ↶
      </button>
      <button
        type="button"
        className="rich-text-toolbar-button"
        disabled={disabled || !editor}
        title="Ponów"
        onClick={() => editor?.chain().focus().redo().run()}
      >
        ↷
      </button>
    </div>
  );

  const editorShell = (
    <div
      className={[
        "rich-text-editor-shell",
        error ? "rich-text-editor-shell-error" : "",
        isNotesVariant ? "rich-text-editor-shell-notes" : "",
        isBottomToolbar ? "rich-text-editor-shell-toolbar-bottom" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ minHeight: `${minHeightPx}px` }}
    >
      {showHelper ? (
        <div className="rich-text-editor-shell-header">
          {helperTitle ? <strong>{helperTitle}</strong> : null}
          {helperText ? <p>{helperText}</p> : null}
        </div>
      ) : null}

      {showQuickActions ? (
        <div className="rich-text-quick-actions" aria-label="Szybkie wstawki do opisu">
          {quickActions.map((action) => (
            <button
              key={`${action.label}-${action.content}`}
              type="button"
              className="rich-text-quick-action"
              disabled={disabled || !editor}
              title={action.title ?? `Wstaw ${action.label.toLowerCase()}`}
              onClick={() => insertContent(action.content)}
            >
              {action.emoji ? <span aria-hidden="true">{action.emoji}</span> : null}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      ) : null}

      {!isBottomToolbar ? toolbar : null}

      <EditorContent editor={editor} className="rich-text-editor-content" />

      {isBottomToolbar && isEmojiOpen ? (
        <div className="rich-text-emoji-picker" aria-label="Lista emotek">
          {emojiOptions.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="rich-text-emoji-button"
              disabled={disabled || !editor}
              onClick={() => insertEmoji(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      ) : null}

      {isBottomToolbar ? toolbar : null}

      {!isBottomToolbar && isEmojiOpen ? (
        <div className="rich-text-emoji-picker" aria-label="Lista emotek">
          {emojiOptions.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="rich-text-emoji-button"
              disabled={disabled || !editor}
              onClick={() => insertEmoji(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      ) : null}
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
