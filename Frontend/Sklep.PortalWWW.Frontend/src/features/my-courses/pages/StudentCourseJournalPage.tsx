import { useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { myCoursesApi } from "@/features/my-courses/api/myCoursesApi";
import { studentGradesApi } from "@/features/my-courses/api/studentGradesApi";
import { studentMeetingsApi } from "@/features/my-courses/api/studentMeetingsApi";
import type { MyEnrollmentGrades } from "@/features/my-courses/types/studentGrade";
import {
  formatPointValue,
} from "@/features/my-courses/types/studentGrade";
import type { StudentCourseMeetingListItem } from "@/features/my-courses/types/studentMeeting";
import {
  getStudentAttendanceStatusLabel,
} from "@/features/my-courses/types/studentMeeting";
import {
  buildCoursePageTagLabels,
  formatJournalGradeTitle,
} from "@/features/my-courses/utils/coursePageTags";

interface StudentCourseJournalPageProps {
  courseId: number;
  deliveryId?: number;
  onBackToCourse: () => void;
}

function formatMeetingShortLabel(index: number, startAt: string): string {
  const start = new Date(startAt);
  const month = String(start.getMonth() + 1).padStart(2, "0");
  const day = String(start.getDate()).padStart(2, "0");
  return `Zaj${index} ${month}-${day}`;
}

function getAttendanceIconClass(status: StudentCourseMeetingListItem["myAttendanceStatus"]): string {
  if (status === 0) {
    return "bi-check-lg";
  }

  if (status === 1) {
    return "bi-slash-circle";
  }

  if (status === 2) {
    return "bi-check-circle";
  }

  return "bi-dash-lg";
}

export default function StudentCourseJournalPage({
  courseId,
  deliveryId,
  onBackToCourse,
}: StudentCourseJournalPageProps) {
  const [grades, setGrades] = useState<MyEnrollmentGrades | null>(null);
  const [meetings, setMeetings] = useState<StudentCourseMeetingListItem[]>([]);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!deliveryId) {
      setIsLoading(false);
      setError("Brak formy realizacji. Wróć do kursu i wybierz formę.");
      return;
    }

    const resolvedDeliveryId = deliveryId;
    let cancelled = false;

    async function loadJournal() {
      setIsLoading(true);
      setError(null);

      try {
        const [gradesData, meetingsData, courseData] = await Promise.all([
          studentGradesApi.getGrades(courseId, resolvedDeliveryId),
          studentMeetingsApi.getMeetings(courseId, resolvedDeliveryId),
          myCoursesApi.getMyCourseDetail(courseId),
        ]);

        if (!cancelled) {
          setGrades(gradesData);
          setCourseTitle(courseData.title);
          setCourseCode(courseData.code);
          setMeetings(
            [...meetingsData].sort(
              (left, right) => new Date(left.startAt).getTime() - new Date(right.startAt).getTime(),
            ),
          );
        }
      } catch (loadError) {
        if (!cancelled) {
          setGrades(null);
          setMeetings([]);
          if (isAxiosError(loadError) && loadError.response?.status === 404) {
            setError("Nie znaleziono kursu lub nie masz do niego dostępu.");
          } else {
            setError("Nie udało się pobrać dziennika.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadJournal();

    return () => {
      cancelled = true;
    };
  }, [courseId, deliveryId]);

  const tagLabels = useMemo(
    () => buildCoursePageTagLabels(grades?.formName ?? "", courseCode),
    [courseCode, grades?.formName],
  );

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie dziennika...</p>
      </div>
    );
  }

  if (error || !grades) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error ?? "Nie udało się wczytać dziennika."}</p>
        <button className="btn btn-outline" onClick={onBackToCourse} type="button">
          Wróć do kursu
        </button>
      </div>
    );
  }

  const { components, summary } = grades;
  const hasComponents = components.length > 0;

  return (
    <div className="page-layout my-courses-page course-journal-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Dziennik ocen / obecności</span>
      </nav>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót
          </button>
        </div>

        <section className="course-journal-banner">
          <h1 className="course-journal-banner__title">
            {courseTitle ? `${courseTitle} - Dziennik ocen / obecności` : "Dziennik ocen / obecności"}
          </h1>
          {courseCode ? <span className="course-journal-banner__code">{courseCode}</span> : null}
        </section>

        {tagLabels.length > 0 ? (
          <section className="course-journal-tags">
            <div className="course-journal-tags__list">
              {tagLabels.map((label) => (
                <span className="course-journal-tag" key={label}>
                  {label}
                </span>
              ))}
            </div>
            <button className="course-journal-requirements-btn" disabled type="button">
              Warunki zaliczenia
            </button>
          </section>
        ) : null}

        <div className="course-journal-grid">
          <section className="course-journal-panel">
            <header className="course-journal-panel-header">
              <i className="bi bi-journal-check" aria-hidden="true" />
              <h2>Dziennik ocen</h2>
            </header>
            <div className="course-journal-panel-body">
              <ul className="course-journal-grades-list">
                <li className="course-journal-grade-item course-journal-grade-item-total">
                  <span className="course-journal-grade-icon course-journal-grade-icon-total" aria-hidden="true">
                    <i className="bi bi-bullseye" />
                  </span>
                  <div className="course-journal-grade-content">
                    <strong>Punktacja końcowa: {formatPointValue(summary.totalEarned)}</strong>
                  </div>
                  <span className="course-journal-grade-total-check" aria-hidden="true">
                    <i className="bi bi-check2-all" />
                  </span>
                </li>

                {!hasComponents ? (
                  <li className="course-journal-empty-row">
                    <p className="home-section-subtitle">
                      Brak ocen. Punkty pojawią się po ocenieniu zadań lub dodaniu elementów punktowych.
                    </p>
                  </li>
                ) : (
                  components.map((component) => {
                    const isMissing = component.myEarnedPoints === null;

                    return (
                      <li
                        className={`course-journal-grade-item${isMissing ? " course-journal-grade-item-missing" : ""}`}
                        key={component.id}
                      >
                        <span className="course-journal-grade-icon" aria-hidden="true">
                          <i className="bi bi-bookmark-fill" />
                        </span>
                        <div className="course-journal-grade-content">
                          <strong>{formatJournalGradeTitle(component.title, component.maxPoints)}</strong>
                          {!isMissing ? (
                            <span className="course-journal-grade-result">
                              Wynik: <em>{formatPointValue(component.myEarnedPoints!)}</em>
                            </span>
                          ) : null}
                          {component.isFromTask ? (
                            <span className="course-journal-task-source">z zadania</span>
                          ) : null}
                        </div>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          </section>

          <section className="course-journal-panel">
            <header className="course-journal-panel-header">
              <i className="bi bi-clock-history" aria-hidden="true" />
              <h2>Dziennik obecności</h2>
            </header>
            <div className="course-journal-panel-body">
              {meetings.length === 0 ? (
                <p className="home-section-subtitle course-journal-empty-row">
                  Brak spotkań w harmonogramie dla tej formy realizacji.
                </p>
              ) : (
                <ul className="course-journal-attendance-list">
                  {meetings.map((meeting, index) => {
                    const isAbsent = meeting.myAttendanceStatus === 1;
                    const isPresent = meeting.myAttendanceStatus === 0;
                    const meetingLabel = formatMeetingShortLabel(index + 1, meeting.startAt);
                    const statusLabel = getStudentAttendanceStatusLabel(meeting.myAttendanceStatus).toLowerCase();

                    return (
                      <li
                        className={`course-journal-attendance-item${
                          isPresent
                            ? " course-journal-attendance-item-present"
                            : isAbsent
                              ? " course-journal-attendance-item-absent"
                              : ""
                        }`}
                        key={meeting.id}
                      >
                        <span
                          className={`course-journal-attendance-icon${
                            isPresent
                              ? " course-journal-attendance-icon-present"
                              : isAbsent
                                ? " course-journal-attendance-icon-absent"
                                : ""
                          }`}
                          aria-hidden="true"
                        >
                          <i className={`bi ${getAttendanceIconClass(meeting.myAttendanceStatus)}`} />
                        </span>
                        <div className="course-journal-attendance-content">
                          <strong>
                            {meetingLabel} -{" "}
                            <span className="course-journal-attendance-status">{statusLabel}</span>
                          </strong>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
