import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { myCoursesApi } from "@/features/my-courses/api/myCoursesApi";
import type { MyCourseDelivery, MyCourseDetail } from "@/features/my-courses/types/myCourse";
import { isRichTextEmpty } from "@/utils/richText";

interface MyCourseDetailPageProps {
  courseId: number;
  onBackToList: () => void;
}

const PROJECT_EXTRA_ACTION = { icon: "bi-search", label: "Badania" } as const;

const BASE_DELIVERY_ACTIONS = [
  { icon: "bi-journal-text", label: "Dziennik" },
  { icon: "bi-cloud", label: "Materiały" },
  { icon: "bi-pencil-square", label: "Zadania" },
  { icon: "bi-gear-wide-connected", label: "Projekty" },
  { icon: "bi-cloud-arrow-down", label: "Narzędzia" },
  { icon: "bi-camera-video", label: "Konferencje" },
  { icon: "bi-camera-reels", label: "Video" },
  { icon: "bi-chat-left-text", label: "Forum" },
  { icon: "bi-people", label: "Spotkania" },
] as const;

type DeliveryAction = (typeof BASE_DELIVERY_ACTIONS)[number] | typeof PROJECT_EXTRA_ACTION;

const INFO_ROWS = [
  { key: "subject", label: "Przedmiot", icon: "bi-mortarboard" },
  { key: "code", label: "Kod", icon: "bi-folder2" },
  { key: "hours", label: "Liczba godzin", icon: "bi-clock" },
] as const;

function formatDurationHours(minutes: number): string {
  if (!minutes) {
    return "0";
  }

  const hours = minutes / 60;
  return Number.isInteger(hours) ? hours.toString() : hours.toFixed(1);
}

function getPrimaryLecturer(delivery: MyCourseDelivery): string {
  return delivery.lecturers[0]?.lecturerFullName || "Brak przypisanego prowadzącego";
}

function getDeliveryFormIcon(_formName: string): string {
  return "bi-megaphone-fill";
}

function getDeliveryActions(formName: string): DeliveryAction[] {
  const normalized = formName.toLowerCase();
  const actions: DeliveryAction[] = [...BASE_DELIVERY_ACTIONS];

  if (normalized.includes("proj")) {
    actions.push(PROJECT_EXTRA_ACTION);
  }

  return actions;
}

export default function MyCourseDetailPage({ courseId, onBackToList }: MyCourseDetailPageProps) {
  const [course, setCourse] = useState<MyCourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSyllabus, setShowSyllabus] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCourse() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await myCoursesApi.getMyCourseDetail(courseId);
        if (!cancelled) {
          setCourse(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setCourse(null);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono kursu lub nie masz do niego dostępu.");
          } else {
            setError("Nie udało się pobrać szczegółów kursu.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadCourse();

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie szczegółów kursu...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać kursu."}</p>
        <button className="btn btn-outline" onClick={onBackToList} type="button">
          Wróć do listy kursów
        </button>
      </div>
    );
  }

  const hasSyllabus = !isRichTextEmpty(course.description);
  const progressPoints = Math.round(course.progressPercentage);
  const infoValues: Record<(typeof INFO_ROWS)[number]["key"], string> = {
    subject: course.subjectTitle,
    code: course.code || "—",
    hours: formatDurationHours(course.durationMinutes),
  };

  return (
    <div className="page-layout my-course-detail-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Szczegóły kursu</span>
      </nav>

      <div className="my-course-detail-toolbar">
        <button className="my-course-back-btn" onClick={onBackToList} type="button">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Powrót
        </button>
      </div>

      <section className="my-course-detail-banner">
        <div className="my-course-detail-banner-top">
          <h1 className="my-course-detail-title">
            <i className="bi bi-journal-bookmark-fill" aria-hidden="true" />
            {course.title}
          </h1>
        </div>
        <hr className="my-course-detail-banner-divider" aria-hidden="true" />
        <div className="my-course-detail-banner-bottom">
          <p className="my-course-detail-points">
            Suma punktów z przedmiotu: {progressPoints}
          </p>
        </div>
      </section>

      <div className="my-course-detail-layout">
        <aside className="my-course-detail-sidebar">
          <section className="my-course-info-card">
            <header className="my-course-info-card-header">
              <i className="bi bi-file-earmark-text" aria-hidden="true" />
              <h2>Informacje</h2>
            </header>
            <dl className="my-course-info-list">
              {INFO_ROWS.map((row) => (
                <div key={row.key}>
                  <dt>
                    <i className={`bi ${row.icon}`} aria-hidden="true" />
                    {row.label}
                  </dt>
                  <dd>{infoValues[row.key]}</dd>
                </div>
              ))}
            </dl>
          </section>

          {hasSyllabus ? (
            <button
              className="my-course-syllabus-btn"
              onClick={() => setShowSyllabus((current) => !current)}
              type="button"
            >
              <i className="bi bi-info-circle" aria-hidden="true" />
              {showSyllabus ? "Ukryj syllabus" : "Pokaż syllabus"}
            </button>
          ) : null}

          {showSyllabus ? (
            <section className="my-course-syllabus-panel">
              <div
                className="my-course-syllabus-content"
                dangerouslySetInnerHTML={{ __html: course.description }}
              />
            </section>
          ) : null}
        </aside>

        <div className="my-course-detail-main">
          {course.deliveries.length === 0 ? (
            <div className="empty-state">
              <p className="home-section-subtitle">Brak przypisanych form realizacji dla tego kursu.</p>
            </div>
          ) : (
            course.deliveries.map((delivery) => (
              <section className="my-course-delivery-card" key={delivery.id}>
                <header className="my-course-delivery-header">
                  <h2>
                    <i className={`bi ${getDeliveryFormIcon(delivery.formName)}`} aria-hidden="true" />
                    {delivery.formName.toUpperCase()}
                  </h2>
                  <span>{course.code}</span>
                </header>

                <div className="my-course-delivery-badges">
                  <span className="my-course-badge my-course-badge-cyan">
                    Punktacja końcowa: {progressPoints}
                  </span>
                  <span className="my-course-badge my-course-badge-dark">Zadania do oddania: 0</span>
                  <span className="my-course-badge my-course-badge-pink">Nieobecności: 0</span>
                </div>

                <div className="my-course-delivery-body">
                  <div className="my-course-delivery-lecturer">
                    <span className="my-course-lecturer-avatar" aria-hidden="true">
                      <i className="bi bi-person-fill" />
                    </span>
                    <strong>{getPrimaryLecturer(delivery)}</strong>
                  </div>

                  <div className="my-course-delivery-actions">
                    {getDeliveryActions(delivery.formName).map((action) => (
                      <button
                        className="my-course-action-btn"
                        disabled
                        key={`${delivery.id}-${action.label}`}
                        title={`${action.label} (wkrótce)`}
                        type="button"
                      >
                        <span>{action.label}</span>
                        <i className={`bi ${action.icon}`} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
