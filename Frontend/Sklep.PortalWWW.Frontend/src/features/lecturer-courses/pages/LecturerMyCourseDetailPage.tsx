import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { lecturerCoursesApi } from "@/features/lecturer-courses/api/lecturerCoursesApi";
import { lecturerMeetingsApi } from "@/features/lecturer-courses/api/lecturerMeetingsApi";
import { lecturerTasksApi } from "@/features/lecturer-courses/api/lecturerTasksApi";
import type { LecturerCourseDelivery, LecturerCourseDetail } from "@/features/lecturer-courses/types/lecturerCourse";
import type { LecturerCourseMeetingListItem } from "@/features/lecturer-courses/types/lecturerMeeting";
import { formatPlanLessonHours } from "@/utils/lessonHours";
import SyllabusModal from "@/features/syllabus/components/SyllabusModal";
import { syllabusApi } from "@/features/syllabus/api/syllabusApi";
import type { CourseSyllabus } from "@/features/syllabus/types/syllabus";

interface LecturerMyCourseDetailPageProps {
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
  { key: "hours", label: "Liczba godzin dydaktycznych", icon: "bi-clock" },
  { key: "role", label: "Rola", icon: "bi-person-badge" },
] as const;

function formatDurationHours(minutes: number): string {
  if (!minutes) {
    return "0";
  }

  return formatPlanLessonHours(minutes);
}

function getPrimaryLecturer(delivery: LecturerCourseDelivery): string {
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

export default function LecturerMyCourseDetailPage({
  courseId,
  onBackToList,
}: LecturerMyCourseDetailPageProps) {
  const [course, setCourse] = useState<LecturerCourseDetail | null>(null);
  const [meetingsByDeliveryId, setMeetingsByDeliveryId] = useState<
    Record<number, LecturerCourseMeetingListItem[]>
  >({});
  const [taskCountByDeliveryId, setTaskCountByDeliveryId] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSyllabus, setShowSyllabus] = useState(false);
  const [syllabus, setSyllabus] = useState<CourseSyllabus | null>(null);
  const [isSyllabusLoading, setIsSyllabusLoading] = useState(false);
  const [syllabusError, setSyllabusError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCourse() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerCoursesApi.getMyCourseDetail(courseId);
        if (!cancelled) {
          setCourse(data);

          const meetingsPerDelivery = await Promise.all(
            data.deliveries.map(async (delivery) => {
              try {
                const meetings = await lecturerMeetingsApi.getMeetings(courseId, delivery.id);
                return [delivery.id, meetings] as const;
              } catch {
                return [delivery.id, []] as const;
              }
            }),
          );

          const taskCountPerDelivery = await Promise.all(
            data.deliveries.map(async (delivery) => {
              try {
                const tasks = await lecturerTasksApi.getTasks(courseId, delivery.id);
                return [delivery.id, tasks.length] as const;
              } catch {
                return [delivery.id, 0] as const;
              }
            }),
          );

          if (!cancelled) {
            setMeetingsByDeliveryId(Object.fromEntries(meetingsPerDelivery));
            setTaskCountByDeliveryId(Object.fromEntries(taskCountPerDelivery));
          }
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

  useEffect(() => {
    if (!actionMessage) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setActionMessage(null);
    }, 2200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [actionMessage]);

  const handleActionClick = (actionLabel: string, delivery: LecturerCourseDelivery) => {
    if (actionLabel === "Dziennik") {
      window.location.hash = `#my-courses/${courseId}/journal?deliveryId=${delivery.id}`;
      return;
    }

    if (actionLabel === "Spotkania") {
      window.location.hash = `#my-courses/${courseId}/meetings?deliveryId=${delivery.id}`;
      return;
    }

    if (actionLabel === "Zadania") {
      window.location.hash = `#my-courses/${courseId}/tasks?deliveryId=${delivery.id}`;
      return;
    }

    if (actionLabel === "Materiały") {
      window.location.hash = `#my-courses/${courseId}/materials?deliveryId=${delivery.id}`;
      return;
    }

    setActionMessage(`Funkcja „${actionLabel}” jest w przygotowaniu.`);
  };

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

  const hasSyllabus = course.hasSyllabus;
  const infoValues: Record<(typeof INFO_ROWS)[number]["key"], string> = {
    subject: course.subjectTitle,
    code: course.code || "—",
    hours: formatDurationHours(course.durationMinutes),
    role: course.teachingRoleLabel,
  };

  return (
    <div className="page-layout my-course-detail-page">
      {actionMessage ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {actionMessage}
        </div>
      ) : null}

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
            Zapisanych studentów: {course.enrolledStudentsCount}
          </p>
          {course.isMainLecturer ? (
            <button
              className="btn btn-primary my-course-final-grades-btn"
              onClick={() => {
                window.location.hash = `#my-courses/${courseId}/final-grades`;
              }}
              type="button"
            >
              Oceny końcowe kursu
            </button>
          ) : null}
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

          <button
            className="my-course-syllabus-btn"
            onClick={() => {
              setShowSyllabus(true);
              if (!syllabus && !isSyllabusLoading) {
                setIsSyllabusLoading(true);
                setSyllabusError(null);
                void syllabusApi
                  .getLecturerSyllabus(courseId)
                  .then(setSyllabus)
                  .catch(() => setSyllabusError("Nie udało się wczytać sylabusa."))
                  .finally(() => setIsSyllabusLoading(false));
              }
            }}
            type="button"
          >
            <i className="bi bi-journal-bookmark-fill" aria-hidden="true" />
            Pokaż syllabus
          </button>

          {course.isMainLecturer ? (
            <button
              className="my-course-syllabus-btn my-course-syllabus-btn--secondary"
              onClick={() => {
                window.location.hash = `#my-courses/${courseId}/syllabus`;
              }}
              type="button"
            >
              <i className="bi bi-pencil-square" aria-hidden="true" />
              {hasSyllabus ? "Edytuj syllabus" : "Uzupełnij syllabus"}
            </button>
          ) : null}
        </aside>

        <div className="my-course-detail-main">
          {course.deliveries.length === 0 ? (
            <div className="empty-state">
              <p className="home-section-subtitle">Brak przypisanych form realizacji dla tego kursu.</p>
            </div>
          ) : (
            course.deliveries.map((delivery) => {
              const deliveryMeetings = meetingsByDeliveryId[delivery.id] ?? [];
              const tasksCount = taskCountByDeliveryId[delivery.id] ?? 0;

              return (
              <section
                className={`my-course-delivery-card${
                  delivery.isAssignedToCurrentLecturer ? " my-course-delivery-card-assigned" : ""
                }`}
                key={delivery.id}
              >
                <header className="my-course-delivery-header">
                  <h2>
                    <i className={`bi ${getDeliveryFormIcon(delivery.formName)}`} aria-hidden="true" />
                    {delivery.formName.toUpperCase()}
                  </h2>
                  <span>{course.code}</span>
                </header>

                <div className="my-course-delivery-badges">
                  <span className="my-course-badge my-course-badge-cyan">
                    Zapisanych studentów: {course.enrolledStudentsCount}
                  </span>
                  {delivery.isAssignedToCurrentLecturer ? (
                    <span className="my-course-badge my-course-badge-dark">Twoja forma</span>
                  ) : null}
                  <span className="my-course-badge my-course-badge-pink">
                    Spotkania: {deliveryMeetings.length}
                  </span>
                  <span className="my-course-badge my-course-badge-cyan">
                    Zadania: {tasksCount}
                  </span>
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
                        key={`${delivery.id}-${action.label}`}
                        onClick={() => handleActionClick(action.label, delivery)}
                        type="button"
                      >
                        <span>{action.label}</span>
                        <i className={`bi ${action.icon}`} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            );
            })
          )}
        </div>
      </div>

      <SyllabusModal
        error={syllabusError}
        isLoading={isSyllabusLoading}
        isOpen={showSyllabus}
        onClose={() => setShowSyllabus(false)}
        syllabus={syllabus}
      />
    </div>
  );
}
