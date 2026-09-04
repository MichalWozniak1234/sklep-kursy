import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import Pagination from "@/components/common/Pagination";
import { lecturerCoursesApi } from "@/features/lecturer-courses/api/lecturerCoursesApi";
import {
  LECTURER_TESTS_PAGE_SIZE,
  lecturerTestsApi,
} from "@/features/lecturer-courses/api/lecturerTasksApi";
import type { LecturerCourseListItem } from "@/features/lecturer-courses/types/lecturerCourse";
import type {
  LecturerCourseTestDetail,
  LecturerCourseTestListItem,
} from "@/features/lecturer-courses/types/lecturerTask";
import { formatTaskDueDate } from "@/features/my-courses/types/studentTask";

interface TestDraft {
  courseId: string;
  title: string;
  content: string;
  dueDate: string;
}

function createEmptyDraft(): TestDraft {
  return { courseId: "", title: "", content: "", dueDate: "" };
}

export default function LecturerTestsPage() {
  const [tests, setTests] = useState<LecturerCourseTestListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [courses, setCourses] = useState<LecturerCourseListItem[]>([]);
  const [editingTest, setEditingTest] = useState<LecturerCourseTestDetail | null>(null);
  const [draft, setDraft] = useState<TestDraft>(createEmptyDraft());
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const reloadTests = async (pageToLoad = page) => {
    const data = await lecturerTestsApi.getAllTests({
      page: pageToLoad,
      pageSize: LECTURER_TESTS_PAGE_SIZE,
    });
    setTests(data.items);
    setPage(data.page);
    setTotalCount(data.totalCount);
    setTotalPages(data.totalPages);
  };

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      setIsLoading(true);
      setError(null);

      try {
        const [testsData, coursesData] = await Promise.all([
          lecturerTestsApi.getAllTests({ page, pageSize: LECTURER_TESTS_PAGE_SIZE }),
          lecturerCoursesApi.getMyCourses(),
        ]);
        if (!cancelled) {
          setTests(testsData.items);
          setTotalCount(testsData.totalCount);
          setTotalPages(testsData.totalPages);
          setCourses(coursesData);
        }
      } catch {
        if (!cancelled) {
          setTests([]);
          setError("Nie udało się pobrać testów.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadPage();

    return () => {
      cancelled = true;
    };
  }, [page]);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeoutId = window.setTimeout(() => setMessage(null), 2200);
    return () => window.clearTimeout(timeoutId);
  }, [message]);

  const resetForm = () => {
    setDraft(createEmptyDraft());
    setEditingTest(null);
    setSelectedFile(null);
    setIsFormOpen(false);
  };

  const handleEdit = async (courseId: number, testId: number) => {
    try {
      const detail = await lecturerTestsApi.getTestDetail(courseId, testId);
      setEditingTest(detail);
      setDraft({
        courseId: String(courseId),
        title: detail.title,
        content: detail.content,
        dueDate: detail.dueDate ? detail.dueDate.slice(0, 10) : "",
      });
      setSelectedFile(null);
      setIsFormOpen(true);
    } catch {
      setMessage("Nie udało się wczytać testu do edycji.");
    }
  };

  const handleSave = async () => {
    const courseId = Number(draft.courseId);
    if (!Number.isFinite(courseId) || courseId <= 0 || !draft.title.trim()) {
      return;
    }

    setIsSaving(true);
    setMessage(null);

    try {
      const dueDate = draft.dueDate ? `${draft.dueDate}T23:59:59` : null;
      let savedTest: LecturerCourseTestDetail;

      if (editingTest) {
        savedTest = await lecturerTestsApi.updateTest(courseId, editingTest.id, {
          id: editingTest.id,
          title: draft.title.trim(),
          content: draft.content,
          dueDate,
          sortOrder: editingTest.sortOrder,
        });
      } else {
        savedTest = await lecturerTestsApi.createTest(courseId, {
          title: draft.title.trim(),
          content: draft.content,
          dueDate,
        });
      }

      if (selectedFile) {
        savedTest = await lecturerTestsApi.uploadTestAttachment(courseId, savedTest.id, selectedFile);
      }

      await reloadTests();
      resetForm();
      setMessage(editingTest ? "Test został zaktualizowany." : "Test został dodany.");
    } catch (saveError) {
      if (isAxiosError(saveError) && typeof saveError.response?.data === "object") {
        const data = saveError.response.data as { message?: string };
        setMessage(data.message ?? "Nie udało się zapisać testu.");
      } else {
        setMessage("Nie udało się zapisać testu.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (courseId: number, testId: number) => {
    if (!window.confirm("Usunąć ten test?")) {
      return;
    }

    setIsSaving(true);
    try {
      await lecturerTestsApi.deleteTest(courseId, testId);
      await reloadTests();
      if (editingTest?.id === testId) {
        resetForm();
      }
      setMessage("Test został usunięty.");
    } catch {
      setMessage("Nie udało się usunąć testu.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-layout my-courses-page course-tasks-page">
      {message ? (
        <div className="cart-toast" role="status">
          <i className="bi bi-info-circle-fill" aria-hidden="true" />
          {message}
        </div>
      ) : null}

      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Testy</h1>
          <p className="home-section-subtitle">
            {isLoading ? "Ładowanie..." : `${tests.length} testów w Twoich kursach`}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          {!isFormOpen ? (
            <button className="btn btn-primary" onClick={() => setIsFormOpen(true)} type="button">
              Dodaj test
            </button>
          ) : null}
        </div>

        {isFormOpen ? (
          <section className="course-task-editor">
            <h2>{editingTest ? "Edytuj test" : "Nowy test"}</h2>
            <label className="course-task-editor-field">
              <span>Kurs</span>
              <select
                className="attendance-field-input"
                disabled={Boolean(editingTest)}
                onChange={(event) => setDraft((current) => ({ ...current, courseId: event.target.value }))}
                value={draft.courseId}
              >
                <option value="">Wybierz kurs</option>
                {courses.map((course) => (
                  <option key={course.courseId} value={course.courseId}>
                    {course.title} ({course.code})
                  </option>
                ))}
              </select>
            </label>
            <label className="course-task-editor-field">
              <span>Tytuł</span>
              <input
                className="attendance-field-input"
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                type="text"
                value={draft.title}
              />
            </label>
            <label className="course-task-editor-field">
              <span>Treść</span>
              <textarea
                className="attendance-field-input course-task-editor-textarea"
                onChange={(event) => setDraft((current) => ({ ...current, content: event.target.value }))}
                rows={8}
                value={draft.content}
              />
            </label>
            <label className="course-task-editor-field">
              <span>Termin</span>
              <input
                className="attendance-field-input"
                onChange={(event) => setDraft((current) => ({ ...current, dueDate: event.target.value }))}
                type="date"
                value={draft.dueDate}
              />
            </label>
            <label className="course-task-editor-field">
              <span>Załącznik</span>
              <input
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.jpg,.jpeg,.png,.webp"
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                type="file"
              />
            </label>
            <div className="course-task-editor-actions">
              <button
                className="btn btn-primary"
                disabled={isSaving || !draft.title.trim() || !draft.courseId}
                onClick={() => void handleSave()}
                type="button"
              >
                {isSaving ? "Zapisywanie..." : "Zapisz"}
              </button>
              <button className="btn btn-outline" disabled={isSaving} onClick={resetForm} type="button">
                Anuluj
              </button>
            </div>
          </section>
        ) : null}

        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie testów...</p>
          </div>
        ) : tests.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak testów</p>
            <p className="home-section-subtitle">Dodaj pierwszy test przypisany do kursu.</p>
          </div>
        ) : (
          <>
            <div className="course-task-list">
              {tests.map((test) => (
                <article className="course-task-list-item course-task-list-item-static" key={test.id}>
                  <div className="course-task-list-item-icon" aria-hidden="true">
                    <i className="bi bi-journal-check" />
                  </div>
                  <div className="course-task-list-item-main">
                    <strong className="course-task-list-item-title">{test.title}</strong>
                    <span className="course-task-list-item-meta">
                      {test.courseTitle} · {test.formName || "Cały kurs"}
                    </span>
                    <span className="course-task-list-item-meta">
                      Termin: {formatTaskDueDate(test.dueDate)}
                    </span>
                  </div>
                  <div className="course-task-list-item-actions">
                    <button
                      className="btn btn-outline"
                      disabled={isSaving}
                      onClick={() => void handleEdit(test.courseId, test.id)}
                      type="button"
                    >
                      Edytuj
                    </button>
                    <button
                      className="btn btn-outline"
                      disabled={isSaving}
                      onClick={() => void handleDelete(test.courseId, test.id)}
                      type="button"
                    >
                      Usuń
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <Pagination
              currentPage={page}
              onPageChange={setPage}
              pageSize={LECTURER_TESTS_PAGE_SIZE}
              totalItems={totalCount}
              totalPages={totalPages}
            />
          </>
        )}
      </div>
    </div>
  );
}
