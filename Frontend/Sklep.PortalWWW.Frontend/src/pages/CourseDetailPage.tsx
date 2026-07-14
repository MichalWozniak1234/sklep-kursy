import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { courseApi } from "@/features/courses/api/courseApi";
import CourseScheduleModal from "@/features/courses/components/CourseScheduleModal";
import type { CourseDetail, PublicCourseScheduleItem } from "@/features/courses/types/course";
import { formatPlanLessonHours } from "@/utils/lessonHours";
import { resolveMediaUrl } from "@/utils/mediaUrl";
import { isRichTextEmpty } from "@/utils/richText";

interface CourseDetailPageProps {
  courseId: number;
  onAddToCart: (course: CourseDetail) => void;
  onBackToList: () => void;
}

function formatPrice(price: number): string {
  if (price === 0) return "Bezpłatny";
  return new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(price);
}

function formatDuration(minutes: number | null): string | null {
  if (!minutes) return null;
  return `${formatPlanLessonHours(minutes)} godz. dydaktyczne`;
}

function formatDate(value: string | null): string | null {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

interface CourseDetailBackLinkProps {
  onBackToList: () => void;
}

interface CourseDetailFeaturesProps {
  isCertified: boolean;
  isTranscriptAvailable: boolean;
  isSubsidized: boolean;
}

function CourseDetailFeatures({
  isCertified,
  isTranscriptAvailable,
  isSubsidized,
}: CourseDetailFeaturesProps) {
  return (
    <ul className="course-detail-features" aria-label="Cechy kursu">
      <li className="course-detail-feature">
        <span
          className={`course-detail-feature-status ${isCertified ? "is-yes" : "is-no"}`}
          aria-label={isCertified ? "Tak" : "Nie"}
        >
          <i
            className={`bi ${isCertified ? "bi-check-circle-fill" : "bi-x-circle"}`}
            aria-hidden="true"
          />
        </span>
        <span className="course-detail-feature-label">Certyfikowany</span>
      </li>
      <li className="course-detail-feature">
        <span
          className={`course-detail-feature-status ${isTranscriptAvailable ? "is-yes" : "is-no"}`}
          aria-label={isTranscriptAvailable ? "Tak" : "Nie"}
        >
          <i
            className={`bi ${isTranscriptAvailable ? "bi-check-circle-fill" : "bi-x-circle"}`}
            aria-hidden="true"
          />
        </span>
        <span className="course-detail-feature-label">Dostępna transkrypcja</span>
      </li>
      <li className="course-detail-feature">
        <span
          className={`course-detail-feature-status ${isSubsidized ? "is-yes" : "is-no"}`}
          aria-label={isSubsidized ? "Tak" : "Nie"}
        >
          <i
            className={`bi ${isSubsidized ? "bi-check-circle-fill" : "bi-x-circle"}`}
            aria-hidden="true"
          />
        </span>
        <span className="course-detail-feature-label">Dofinansowany</span>
      </li>
    </ul>
  );
}

function CourseDetailBackLink({ onBackToList }: CourseDetailBackLinkProps) {
  return (
    <a
      className="course-detail-back-link"
      href="#shop"
      onClick={(event) => {
        event.preventDefault();
        onBackToList();
      }}
    >
      <i className="bi bi-arrow-left" aria-hidden="true" />
      Wróć do listy
    </a>
  );
}

export default function CourseDetailPage({
  courseId,
  onAddToCart,
  onBackToList,
}: CourseDetailPageProps) {
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [scheduleItems, setScheduleItems] = useState<PublicCourseScheduleItem[]>([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [scheduleLoadedForCourseId, setScheduleLoadedForCourseId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCourse() {
      setIsLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const data = await courseApi.getCourseById(courseId);
        if (!cancelled) {
          setCourse(data);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }

        setCourse(null);
        if (isAxiosError(err) && err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError("Nie udało się pobrać szczegółów kursu.");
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
    setScheduleItems([]);
    setScheduleLoading(false);
    setScheduleError(null);
    setIsScheduleOpen(false);
    setScheduleLoadedForCourseId(null);
  }, [courseId]);

  useEffect(() => {
    if (!isScheduleOpen || scheduleLoadedForCourseId === courseId) {
      return;
    }

    let cancelled = false;

    async function loadSchedule() {
      setScheduleLoading(true);
      setScheduleError(null);

      try {
        const data = await courseApi.getCourseSchedule(courseId);
        if (!cancelled) {
          setScheduleItems(data);
          setScheduleLoadedForCourseId(courseId);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }

        if (isAxiosError(err) && err.response?.status === 404) {
          setScheduleError("Harmonogram kursu nie jest dostępny.");
        } else {
          setScheduleError("Nie udało się pobrać harmonogramu kursu.");
        }
      } finally {
        if (!cancelled) {
          setScheduleLoading(false);
        }
      }
    }

    void loadSchedule();

    return () => {
      cancelled = true;
    };
  }, [courseId, isScheduleOpen, scheduleLoadedForCourseId]);

  if (isLoading) {
    return (
      <div className="page-layout course-detail-page">
        <CourseDetailBackLink onBackToList={onBackToList} />
        <div className="empty-state">
          <p className="home-section-subtitle">Ładowanie szczegółów kursu...</p>
        </div>
      </div>
    );
  }

  if (notFound || !course) {
    return (
      <div className="page-layout course-detail-page">
        <CourseDetailBackLink onBackToList={onBackToList} />
        <div className="empty-state">
          <p className="empty-state-title">Kurs niedostępny</p>
          <p className="home-section-subtitle">
            Ten kurs nie istnieje albo nie jest aktualnie dostępny w sklepie.
          </p>
          {error && <p className="home-section-subtitle">{error}</p>}
        </div>
      </div>
    );
  }

  const imageUrl = resolveMediaUrl(course.imageUrl);
  const duration = formatDuration(course.durationMinutes);
  const startDate = formatDate(course.startDate);
  const endDate = formatDate(course.endDate);
  const hasDescription = !isRichTextEmpty(course.description);

  return (
    <div className="page-layout course-detail-page">
      <CourseDetailBackLink onBackToList={onBackToList} />

      <div className="course-detail-hero">
        <div className="course-detail-media">
          {imageUrl ? (
            <img className="course-detail-image" src={imageUrl} alt={course.title} />
          ) : (
            <div className="course-detail-image course-detail-image-placeholder">
              <i className="bi bi-book" aria-hidden="true" />
            </div>
          )}
        </div>

        <aside className="course-detail-sidebar">
          <h1 className="course-detail-title">{course.title}</h1>

          <div className="course-detail-badges">
            {course.isPromoted && (
              <span className="course-detail-promoted-badge">
                <i className="bi bi-star-fill" aria-hidden="true" />
                Promowany
              </span>
            )}
            <span className="course-detail-category-pill">
              <i className={`bi ${course.categoryIcon || "bi-tag"}`} aria-hidden="true" />
              {course.categoryName}
            </span>
          </div>

          <div className="course-detail-meta-grid">
            {duration && (
              <div className="course-detail-meta-item">
                <i className="bi bi-clock" aria-hidden="true" />
                <span>{duration}</span>
              </div>
            )}
            {course.statusLabel && (
              <div className="course-detail-meta-item">
                <i className="bi bi-check2-circle" aria-hidden="true" />
                <span>{course.statusLabel}</span>
              </div>
            )}
            {startDate && endDate && (
              <div className="course-detail-meta-item course-detail-meta-item--schedule">
                <div className="course-detail-meta-item__text">
                  <i className="bi bi-calendar-event" aria-hidden="true" />
                  <span>
                    {startDate} – {endDate}
                  </span>
                </div>
                <button
                  className="course-detail-schedule-trigger"
                  onClick={() => setIsScheduleOpen(true)}
                  type="button"
                  aria-label="Otwórz harmonogram kursu"
                  title="Otwórz harmonogram kursu"
                >
                  <i className="bi bi-calendar-week" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div className="course-detail-purchase">
            <div>
              <span className="course-detail-price-label">Cena</span>
              <strong
                className={`course-detail-price ${course.price === 0 ? "course-detail-price--free" : ""}`}
              >
                {formatPrice(course.price)}
              </strong>
            </div>
            <button
              type="button"
              className="btn btn-primary course-detail-cart-btn"
              onClick={() => onAddToCart(course)}
            >
              <i className="bi bi-cart-plus" aria-hidden="true" />
              Do koszyka
            </button>
          </div>
        </aside>
      </div>

      <CourseDetailFeatures
        isCertified={course.isCertified}
        isTranscriptAvailable={course.isTranscriptAvailable}
        isSubsidized={course.isSubsidized}
      />

      <section className="course-detail-opis" aria-labelledby="course-detail-opis-heading">
        <header className="course-detail-opis-header">
          <h2 id="course-detail-opis-heading" className="course-detail-opis-title">
            Opis
          </h2>
          {/* <p className="course-detail-opis-subtitle">Szczegółowe informacje o kursie</p> */}
        </header>
        {hasDescription ? (
          <div
            className="rich-text-preview course-detail-opis-content"
            dangerouslySetInnerHTML={{ __html: course.description }}
          />
        ) : (
          <p className="course-detail-opis-empty">Brak opisu kursu.</p>
        )}
      </section>

      <CourseScheduleModal
        courseTitle={course.title}
        error={scheduleError}
        isLoading={scheduleLoading}
        isOpen={isScheduleOpen}
        meetings={scheduleItems}
        onClose={() => setIsScheduleOpen(false)}
      />
    </div>
  );
}
