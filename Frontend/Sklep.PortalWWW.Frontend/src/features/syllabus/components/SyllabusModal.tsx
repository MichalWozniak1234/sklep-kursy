import { useEffect } from "react";
import { SyllabusAccordion } from "@/features/syllabus/components/SyllabusAccordion";
import type { CourseSyllabus } from "@/features/syllabus/types/syllabus";

interface SyllabusModalProps {
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  syllabus: CourseSyllabus | null;
  onClose: () => void;
}

export default function SyllabusModal({
  isOpen,
  isLoading,
  error,
  syllabus,
  onClose,
}: SyllabusModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="syllabus-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        aria-labelledby="syllabus-modal-title"
        aria-modal="true"
        className="syllabus-modal"
        role="dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="syllabus-modal__header">
          <div>
            <p className="syllabus-modal__eyebrow">
              <i className="bi bi-journal-bookmark-fill" aria-hidden="true" />
              Syllabus przedmiotu
            </p>
            <h2 id="syllabus-modal-title" className="syllabus-modal__title">
              {syllabus ? `${syllabus.code ? `${syllabus.code} · ` : ""}${syllabus.title}` : "Syllabus przedmiotu"}
            </h2>
          </div>
          <button
            aria-label="Zamknij syllabus"
            className="syllabus-modal__close"
            onClick={onClose}
            type="button"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        <div className="syllabus-modal__body">
          {error ? (
            <p className="syllabus-modal__state">{error}</p>
          ) : isLoading ? (
            <p className="syllabus-modal__state">Ładowanie sylabusa...</p>
          ) : syllabus ? (
            <SyllabusAccordion syllabus={syllabus} />
          ) : (
            <p className="syllabus-modal__state">Sylabus nie został jeszcze uzupełniony.</p>
          )}
        </div>

        <footer className="syllabus-modal__footer">
          <button className="syllabus-modal__action" onClick={() => window.print()} type="button">
            Drukuj
          </button>
          <button className="syllabus-modal__action" onClick={onClose} type="button">
            Zamknij
          </button>
        </footer>
      </section>
    </div>
  );
}
