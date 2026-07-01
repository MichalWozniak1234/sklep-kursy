import { useEffect, type ReactNode } from "react";

interface ModalProps {
  children: ReactNode;
  dialogClassName?: string;
  isOpen: boolean;
  nested?: boolean;
  onClose: () => void;
  title: string;
}

export default function Modal({
  children,
  dialogClassName,
  isOpen,
  nested = false,
  onClose,
  title,
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      aria-modal="true"
      className={["modal-backdrop", nested ? "modal-backdrop--nested" : ""].filter(Boolean).join(" ")}
      onClick={onClose}
      role="dialog"
    >
      <div
        className={["modal-dialog", dialogClassName].filter(Boolean).join(" ")}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button
            aria-label="Zamknij modal"
            className="modal-close"
            onClick={onClose}
            type="button"
          >
            x
          </button>
        </div>

        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
