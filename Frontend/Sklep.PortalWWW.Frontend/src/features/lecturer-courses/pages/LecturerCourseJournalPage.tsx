import { useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import Pagination from "@/components/common/Pagination";
import { lecturerCoursesApi } from "@/features/lecturer-courses/api/lecturerCoursesApi";
import {
  LECTURER_JOURNAL_PAGE_SIZE,
  lecturerJournalApi,
} from "@/features/lecturer-courses/api/lecturerJournalApi";
import type { LecturerCourseJournalStudentRow } from "@/features/lecturer-courses/types/lecturerJournal";
import {
  formatJournalDateTime,
  getJournalAttendanceLabel,
} from "@/features/lecturer-courses/types/lecturerJournal";
import { formatPointValue } from "@/features/lecturer-courses/types/lecturerGrade";
import {
  buildCoursePageTagLabels,
  formatJournalGradeTitle,
} from "@/features/my-courses/utils/coursePageTags";

interface LecturerCourseJournalPageProps {
  courseId: number;
  deliveryId?: number;
  onBackToCourse: () => void;
}

export default function LecturerCourseJournalPage({
  courseId,
  deliveryId,
  onBackToCourse,
}: LecturerCourseJournalPageProps) {
  const [students, setStudents] = useState<LecturerCourseJournalStudentRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [formName, setFormName] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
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
        const [data, courseData] = await Promise.all([
          lecturerJournalApi.getJournal(courseId, resolvedDeliveryId, {
            page,
            pageSize: LECTURER_JOURNAL_PAGE_SIZE,
          }),
          lecturerCoursesApi.getMyCourseDetail(courseId),
        ]);

        if (!cancelled) {
          setStudents(data.students);
          setTotalCount(data.totalCount);
          setTotalPages(data.totalPages);
          setFormName(data.formName);
          setCourseTitle(courseData.title);
          setCourseCode(courseData.code);
          setSelectedMemberId(data.students[0]?.courseGroupMemberId ?? null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setStudents([]);
          setSelectedMemberId(null);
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
  }, [courseId, deliveryId, page]);


  const tagLabels = useMemo(
    () => buildCoursePageTagLabels(formName, courseCode),
    [courseCode, formName],
  );

  if (isLoading) {
    return (
      <div className="empty-state">
        <p className="home-section-subtitle">Ładowanie dziennika...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <p className="empty-state-title">{error}</p>
        <button className="btn btn-outline" onClick={onBackToCourse} type="button">
          Wróć do kursu
        </button>
      </div>
    );
  }

  const selectedStudent =
    students.find((student) => student.courseGroupMemberId === selectedMemberId) ?? null;

  return (
    <div className="page-layout my-courses-page course-journal-page lecturer-journal-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Dziennik ocen / obecności</span>
      </nav>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar lecturer-journal-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót
          </button>
          {deliveryId ? (
            <a
              className="course-journal-meetings-link"
              href={`#my-courses/${courseId}/meetings?deliveryId=${deliveryId}`}
            >
              Edytuj obecności
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </a>
          ) : null}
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

        {students.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak aktywnych studentów w grupach kursu</p>
          </div>
        ) : (
          <div className="lecturer-journal-layout">
            <section className="course-journal-panel lecturer-journal-students-panel">
              <header className="course-journal-panel-header">
                <i className="bi bi-people-fill" aria-hidden="true" />
                <h2>Studenci</h2>
              </header>
              <div className="course-journal-panel-body">
                <ul className="lecturer-journal-student-list">
                  {students.map((student) => {
                    const isSelected = student.courseGroupMemberId === selectedMemberId;

                    return (
                      <li key={student.courseGroupMemberId}>
                        <button
                          className={`lecturer-journal-student-btn${isSelected ? " is-selected" : ""}`}
                          onClick={() => setSelectedMemberId(student.courseGroupMemberId)}
                          type="button"
                        >
                          <strong>{student.studentFullName || "—"}</strong>
                          <span>{student.courseGroupName || "—"}</span>
                          <span className="lecturer-journal-student-points">
                            Punkty: {formatPointValue(student.totalEarned)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <Pagination
                  currentPage={page}
                  onPageChange={setPage}
                  pageSize={LECTURER_JOURNAL_PAGE_SIZE}
                  totalItems={totalCount}
                  totalPages={totalPages}
                />
              </div>
            </section>

            {selectedStudent ? (
              <div className="lecturer-journal-details">
                <header className="lecturer-journal-details-header">
                  <div>
                    <h2>{selectedStudent.studentFullName || "—"}</h2>
                    <p>{selectedStudent.institutionalEmail || "—"}</p>
                  </div>
                  <div className="course-journal-grade-item course-journal-grade-item-total lecturer-journal-total-score">
                    <span className="course-journal-grade-icon course-journal-grade-icon-total" aria-hidden="true">
                      <i className="bi bi-bullseye" />
                    </span>
                    <div className="course-journal-grade-content">
                      <strong>Punktacja: {formatPointValue(selectedStudent.totalEarned)}</strong>
                    </div>
                  </div>
                </header>

                <div className="lecturer-journal-details-grid">
                  <section className="course-journal-panel course-journal-panel-nested">
                    <header className="course-journal-panel-header">
                      <i className="bi bi-journal-check" aria-hidden="true" />
                      <h2>Oceny</h2>
                    </header>
                    <div className="course-journal-panel-body">
                      {selectedStudent.grades.length === 0 ? (
                        <p className="home-section-subtitle course-journal-empty-row">
                          Brak ocen i zadań punktowych.
                        </p>
                      ) : (
                        <ul className="course-journal-grades-list">
                          {selectedStudent.grades.map((grade) => {
                            const isMissing = grade.earnedPoints === null;

                            return (
                              <li className="course-journal-grade-item" key={grade.componentId}>
                                <span className="course-journal-grade-icon" aria-hidden="true">
                                  <i className="bi bi-bookmark-fill" />
                                </span>
                                <div className="course-journal-grade-content">
                                  <strong>{formatJournalGradeTitle(grade.title, grade.maxPoints)}</strong>
                                  {!isMissing ? (
                                    <span className="course-journal-grade-result">
                                      Wynik: <em>{formatPointValue(grade.earnedPoints!)}</em>
                                    </span>
                                  ) : null}
                                  {grade.isFromTask ? (
                                    <span className="course-journal-task-source">z zadania</span>
                                  ) : null}
                                </div>
                                <span className="lecturer-journal-grade-date">
                                  {formatJournalDateTime(grade.recordedAt)}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </section>

                  <section className="course-journal-panel course-journal-panel-nested">
                    <header className="course-journal-panel-header">
                      <i className="bi bi-clock-history" aria-hidden="true" />
                      <h2>Obecności</h2>
                    </header>
                    <div className="course-journal-panel-body">
                      {selectedStudent.attendance.length === 0 ? (
                        <p className="home-section-subtitle course-journal-empty-row">
                          Brak spotkań w harmonogramie.
                        </p>
                      ) : (
                        <ul className="course-journal-attendance-list">
                          {selectedStudent.attendance.map((item) => {
                            const isAbsent = item.status === 1;
                            const isPresent = item.status === 0;
                            const statusLabel = getJournalAttendanceLabel(item.status).toLowerCase();

                            return (
                              <li
                                className={`course-journal-attendance-item${
                                  isPresent
                                    ? " course-journal-attendance-item-present"
                                    : isAbsent
                                      ? " course-journal-attendance-item-absent"
                                      : ""
                                }`}
                                key={item.meetingId}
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
                                  <i
                                    className={`bi ${
                                      isPresent
                                        ? "bi-check-lg"
                                        : isAbsent
                                          ? "bi-slash-circle"
                                          : "bi-dash-lg"
                                    }`}
                                  />
                                </span>
                                <div className="course-journal-attendance-content">
                                  <strong>
                                    {item.meetingLabel} -{" "}
                                    <span className="course-journal-attendance-status">{statusLabel}</span>
                                  </strong>
                                </div>
                                <span className="lecturer-journal-attendance-date">
                                  {formatJournalDateTime(item.recordedAt)}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
