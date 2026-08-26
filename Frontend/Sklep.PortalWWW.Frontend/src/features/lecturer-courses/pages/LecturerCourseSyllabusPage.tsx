import { useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { SyllabusAccordion } from "@/features/syllabus/components/SyllabusAccordion";
import SyllabusModal from "@/features/syllabus/components/SyllabusModal";
import SyllabusSectionEditor from "@/features/syllabus/components/SyllabusSectionEditor";
import { syllabusApi } from "@/features/syllabus/api/syllabusApi";
import {
  SyllabusSectionKind,
  emptyContentForKind,
  type CourseSyllabus,
  type CourseSyllabusSection,
  type SyllabusAssessmentContent,
} from "@/features/syllabus/types/syllabus";

interface LecturerCourseSyllabusPageProps {
  courseId: number;
  onBackToCourse: () => void;
}

function updateSection(
  sections: CourseSyllabusSection[],
  definitionId: number,
  content: CourseSyllabusSection["content"],
): CourseSyllabusSection[] {
  return sections.map((section) =>
    section.definitionId === definitionId ? { ...section, content } : section,
  );
}

function formatUpdatedAt(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleString("pl-PL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function LecturerCourseSyllabusPage({
  courseId,
  onBackToCourse,
}: LecturerCourseSyllabusPageProps) {
  const [syllabus, setSyllabus] = useState<CourseSyllabus | null>(null);
  const [creditForm, setCreditForm] = useState("");
  const [sections, setSections] = useState<CourseSyllabusSection[]>([]);
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await syllabusApi.getLecturerSyllabus(courseId);
        if (cancelled) {
          return;
        }
        setSyllabus(data);
        setCreditForm(data.creditForm);
        setSections(
          data.sections.map((section) => {
            if (section.kind !== SyllabusSectionKind.Assessment) {
              return section;
            }

            const content = {
              ...(emptyContentForKind(SyllabusSectionKind.Assessment) as SyllabusAssessmentContent),
              ...(section.content as SyllabusAssessmentContent | null),
            };

            if (content.creditForm) {
              return section;
            }

            return { ...section, content: { ...content, creditForm: data.creditForm } };
          }),
        );
        setOpenKeys([]);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            isAxiosError(loadError) && loadError.response?.status === 404
              ? "Nie znaleziono kursu lub nie masz do niego dostępu."
              : "Nie udało się pobrać sylabusa.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const previewSyllabus: CourseSyllabus | null = useMemo(
    () =>
      syllabus
        ? { ...syllabus, creditForm, sections, hasContent: true }
        : null,
    [syllabus, creditForm, sections],
  );

  const updatedAtLabel = formatUpdatedAt(syllabus?.updatedAt ?? null);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const saved = await syllabusApi.saveLecturerSyllabus(courseId, {
        creditForm,
        sections: sections.map((section) => ({
          definitionId: section.definitionId,
          content: section.content,
        })),
      });
      setSyllabus(saved);
      setCreditForm(saved.creditForm);
      setSections(saved.sections);
      setSaveMessage("Sylabus został zapisany.");
    } catch (saveError) {
      setSaveMessage(
        isAxiosError(saveError)
          ? ((saveError.response?.data as { message?: string })?.message ??
            "Nie udało się zapisać sylabusa.")
          : "Nie udało się zapisać sylabusa.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSection = (key: string) => {
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  };

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie sylabusa...</p>
      </div>
    );
  }

  if (error || !syllabus) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać sylabusa."}</p>
        <button className="btn btn-outline" onClick={onBackToCourse} type="button">
          Wróć do kursu
        </button>
      </div>
    );
  }

  return (
    <div className="page-layout syllabus-editor">
      <div className="my-course-detail-toolbar">
        <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Powrót do kursu
        </button>
      </div>

      <section className="my-course-detail-banner">
        <div className="my-course-detail-banner-top">
          <p className="syllabus-editor-kicker">
            <i className="bi bi-journal-bookmark-fill" aria-hidden="true" />
            {syllabus.canEdit ? "Uzupełnianie sylabusa" : "Podgląd sylabusa"}
          </p>
          <h1 className="my-course-detail-title">{syllabus.title}</h1>
        </div>
        <hr className="my-course-detail-banner-divider" aria-hidden="true" />
        <div className="my-course-detail-banner-bottom syllabus-editor-meta">
          <span className="syllabus-chip">{syllabus.code || "Bez kodu"}</span>
          {syllabus.ects != null ? <span className="syllabus-chip">{syllabus.ects} ECTS</span> : null}
          {syllabus.durationHours ? (
            <span className="syllabus-chip">{syllabus.durationHours} godz.</span>
          ) : null}
          <span className="syllabus-chip syllabus-chip--muted">
            {updatedAtLabel ? `Aktualizacja: ${updatedAtLabel}` : "Jeszcze nie zapisany"}
          </span>
        </div>
      </section>

      {saveMessage ? (
        <div className="cart-toast" role="status">
          {saveMessage}
        </div>
      ) : null}

      {syllabus.canEdit ? (
        <>
          <div className="syllabus-accordion syllabus-accordion--editor">
            {sections.map((section, index) => {
              const isOpen = openKeys.includes(section.key);
              return (
                <section
                  className={`syllabus-accordion__item${isOpen ? " is-open" : ""}`}
                  key={section.definitionId}
                >
                  <button
                    aria-expanded={isOpen}
                    className="syllabus-accordion__header"
                    onClick={() => toggleSection(section.key)}
                    type="button"
                  >
                    <span className="syllabus-accordion__icon" aria-hidden="true">
                      {index + 1}
                    </span>
                    <span className="syllabus-accordion__title">{section.title}</span>
                    <i
                      className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"} syllabus-accordion__chevron`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <div className="syllabus-editor-panel">
                      <SyllabusSectionEditor
                        section={section}
                        syllabus={{ ...syllabus, creditForm, sections }}
                        onChange={(content) => {
                          setSections((current) => updateSection(current, section.definitionId, content));
                          if (section.kind === SyllabusSectionKind.Assessment && content && "creditForm" in content) {
                            setCreditForm(content.creditForm);
                          }
                        }}
                      />
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>

          <div className="syllabus-editor-actions">
            <button
              className="btn btn-primary"
              disabled={isSaving}
              onClick={() => void handleSave()}
              type="button"
            >
              {isSaving ? "Zapisywanie..." : "Zapisz sylabus"}
            </button>
            <button className="btn btn-outline" onClick={() => setIsPreviewOpen(true)} type="button">
              Podgląd
            </button>
          </div>

          <SyllabusModal
            error={null}
            isLoading={false}
            isOpen={isPreviewOpen}
            onClose={() => setIsPreviewOpen(false)}
            syllabus={previewSyllabus}
          />
        </>
      ) : (
        <section className="syllabus-editor-preview">
          <p className="syllabus-editor-note">
            Sylabus może uzupełnić wyłącznie główny prowadzący. Tutaj widzisz ten sam podgląd co studenci.
          </p>
          <SyllabusAccordion syllabus={syllabus} />
        </section>
      )}
    </div>
  );
}
