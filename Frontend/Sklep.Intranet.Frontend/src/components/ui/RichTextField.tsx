import { EditorContent, useEditor } from "@tiptap/react";
import Highlight from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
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

interface ListMenuAction {
  key: string;
  label: string;
  title: string;
  isActive: boolean;
  iconClassName: string;
  onClick: () => void;
}

function ListMenuButtonIcon() {
  return (
    <span className="rich-text-toolbar-menu-button-icon" aria-hidden="true">
      <svg
        className="menu-icon-list-glyph"
        viewBox="0 0 14 14"
        focusable="false"
      >
        <circle cx="2" cy="3" r="1" fill="currentColor" />
        <circle cx="2" cy="7" r="1" fill="currentColor" />
        <circle cx="2" cy="11" r="1" fill="currentColor" />
        <rect x="5" y="2" width="7" height="2" rx="1" fill="currentColor" />
        <rect x="5" y="6" width="7" height="2" rx="1" fill="currentColor" />
        <rect x="5" y="10" width="7" height="2" rx="1" fill="currentColor" />
      </svg>
      <svg
        className="menu-icon-chevron"
        viewBox="0 0 10 10"
        focusable="false"
      >
        <path
          d="M2 3.5 5 6.5 8 3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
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
  const [isListMenuOpen, setIsListMenuOpen] = useState(false);
  const [, setToolbarRenderVersion] = useState(0);
  const listMenuRef = useRef<HTMLDivElement | null>(null);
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
      TaskList,
      TaskItem.configure({
        nested: true,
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

  useEffect(() => {
    if (!editor || editor.isDestroyed) {
      return;
    }

    const syncToolbarState = () => {
      setToolbarRenderVersion((current) => current + 1);
    };

    editor.on("selectionUpdate", syncToolbarState);
    editor.on("transaction", syncToolbarState);
    editor.on("focus", syncToolbarState);
    editor.on("blur", syncToolbarState);

    return () => {
      editor.off("selectionUpdate", syncToolbarState);
      editor.off("transaction", syncToolbarState);
      editor.off("focus", syncToolbarState);
      editor.off("blur", syncToolbarState);
    };
  }, [editor]);

  useEffect(() => {
    if (!isListMenuOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (listMenuRef.current?.contains(event.target as Node)) {
        return;
      }

      setIsListMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isListMenuOpen]);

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
      title: "Podkreslenie",
      isActive: editor?.isActive("underline") ?? false,
      onClick: () => editor?.chain().focus().toggleUnderline().run(),
    },
    {
      key: "heading",
      label: "H",
      title: "Naglowek",
      isActive: editor?.isActive("heading", { level: 3 }) ?? false,
      onClick: () => editor?.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      key: "highlight",
      label: "A",
      title: "Podswietlenie",
      isActive: editor?.isActive("highlight") ?? false,
      onClick: () => editor?.chain().focus().toggleHighlight().run(),
    },
  ];

  const listMenuActions: ListMenuAction[] = [
    {
      key: "bulletList",
      label: "Bullet List",
      title: "Lista wypunktowana",
      isActive: editor?.isActive("bulletList") ?? false,
      iconClassName: "is-bullet-list",
      onClick: () => {
        editor?.chain().focus().toggleBulletList().run();
        setIsListMenuOpen(false);
      },
    },
    {
      key: "orderedList",
      label: "Ordered List",
      title: "Lista numerowana",
      isActive: editor?.isActive("orderedList") ?? false,
      iconClassName: "is-ordered-list",
      onClick: () => {
        editor?.chain().focus().toggleOrderedList().run();
        setIsListMenuOpen(false);
      },
    },
    {
      key: "taskList",
      label: "Task List",
      title: "Lista z checkboxami",
      isActive: editor?.isActive("taskList") ?? false,
      iconClassName: "is-task-list",
      onClick: () => {
        editor?.chain().focus().toggleTaskList().run();
        setIsListMenuOpen(false);
      },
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

      <div className="rich-text-toolbar-menu-shell" ref={listMenuRef}>
        <button
          type="button"
          className={[
            "rich-text-toolbar-button",
            "rich-text-toolbar-menu-button",
            isBottomToolbar ? "rich-text-toolbar-menu-button-upward" : "",
            isListMenuOpen ? "is-active" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          disabled={disabled || !editor}
          title="Wstaw liste"
          aria-haspopup="menu"
          aria-expanded={isListMenuOpen}
          onClick={() => setIsListMenuOpen((current) => !current)}
        >
          <ListMenuButtonIcon />
        </button>

        {isListMenuOpen ? (
          <div
            className={[
              "rich-text-toolbar-menu",
              isBottomToolbar ? "rich-text-toolbar-menu-upward" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            role="menu"
            aria-label="Typ listy"
          >
            {listMenuActions.map((action) => (
              <button
                key={action.key}
                type="button"
                className={[
                  "rich-text-toolbar-menu-item",
                  action.isActive ? "is-active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                role="menuitem"
                title={action.title}
                onClick={action.onClick}
              >
                <span
                  className={[
                    "rich-text-toolbar-menu-item-icon",
                    action.iconClassName,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-hidden="true"
                />
                <span>{action.label}</span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {showEmojiButton ? (
        <>
          <span className="rich-text-toolbar-sep" aria-hidden="true" />
          <button
            type="button"
            className={`rich-text-toolbar-button ${isEmojiOpen ? "is-active" : ""}`}
            disabled={disabled || !editor}
            title="Wstaw emotke"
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
        title="Ponow"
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
