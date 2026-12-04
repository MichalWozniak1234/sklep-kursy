import { useEffect, useRef, useState } from "react";
import Pagination from "@/components/common/Pagination";
import StudentGlobalTaskRow from "@/features/my-courses/components/StudentGlobalTaskRow";
import { useStudentTasksPage } from "@/features/my-courses/hooks/useStudentTasksPage";
import type { StudentGlobalTasksTab } from "@/features/my-courses/api/studentTasksApi";
import { formatAcademicSemesterLabel } from "@/features/my-courses/types/myCourseFilters";

const TASK_TABS: { key: StudentGlobalTasksTab; label: string }[] = [
  { key: "pending", label: "Do zaliczenia i oceny" },
  { key: "recent", label: "Ostatnio ocenione" },
  { key: "incomplete", label: "Niezrealizowane" },
];

export default function StudentTasksGlobalPage() {
  const {
    tasks,
    academicSemesters,
    filters,
    activeTab,
    selectedSemesterFilterLabel,
    listBarTitle,
    isLoading,
    isFiltersLoading,
    error,
    page,
    totalCount,
    totalPages,
    pageSize,
    setAcademicSemesterId,
    setActiveTab,
    setPage,
  } = useStudentTasksPage();

  const [isSemesterMenuOpen, setIsSemesterMenuOpen] = useState(false);
  const semesterMenuRef = useRef<HTMLDivElement>(null);
  const isBusy = isLoading || isFiltersLoading;
  const hasSelectedSemester = filters.academicSemesterId != null;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (semesterMenuRef.current && !semesterMenuRef.current.contains(event.target as Node)) {
        setIsSemesterMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="page-layout my-courses-page student-tasks-global-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Zadania</span>
      </nav>

      <div className="student-tasks-global-header">
        <div className="student-tasks-global-header__copy">
          <h1 className="student-tasks-global-header__title">Zadania</h1>
          <p className="student-tasks-global-header__subtitle">{selectedSemesterFilterLabel}</p>
        </div>

        <div className="student-tasks-header-pickers" ref={semesterMenuRef}>
          <div className="student-tasks-semester-picker">
            <button
              type="button"
              className="student-tasks-semester-picker__trigger"
              aria-expanded={isSemesterMenuOpen}
              aria-haspopup="listbox"
              aria-label="Wybierz semestr"
              disabled={isFiltersLoading || academicSemesters.length === 0}
              onClick={() => {
                setIsSemesterMenuOpen((open) => !open);
              }}
            >
              <i className="bi bi-calendar3" aria-hidden="true" />
              <span className="student-tasks-semester-picker__value">{selectedSemesterFilterLabel}</span>
              <i className="bi bi-chevron-down" aria-hidden="true" />
            </button>

            {isSemesterMenuOpen && academicSemesters.length > 0 ? (
              <ul className="student-tasks-semester-picker__menu" role="listbox">
                {academicSemesters.map((semester) => {
                  const isSelected = filters.academicSemesterId === semester.id;
                  return (
                    <li key={semester.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={isSelected ? "is-selected" : undefined}
                        onClick={() => {
                          setAcademicSemesterId(semester.id);
                          setIsSemesterMenuOpen(false);
                        }}
                      >
                        <span>{formatAcademicSemesterLabel(semester)}</span>
                        {isSelected ? <i className="bi bi-check2" aria-hidden="true" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </div>

      <div className="student-tasks-tabs" role="tablist" aria-label="Filtry zadań">
        {TASK_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`student-tasks-tab${activeTab === tab.key ? " is-active" : ""}`}
            onClick={() => {
              setActiveTab(tab.key);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="page-layout-body">
        <div className="student-tasks-list-bar">
          <i className="bi bi-list" aria-hidden="true" />
          <span>{isBusy ? "Ładowanie zadań..." : listBarTitle}</span>
        </div>

        {error ? (
          <div className="empty-state student-tasks-empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isBusy ? (
          <div className="empty-state student-tasks-empty-state">
            <p className="home-section-subtitle">Ładowanie zadań...</p>
          </div>
        ) : academicSemesters.length === 0 || !hasSelectedSemester ? (
          <div className="empty-state student-tasks-empty-state">
            <p className="empty-state-title">Brak semestru do wyświetlenia</p>
            <p className="home-section-subtitle">
              Wybierz semestr w prawym górnym rogu albo poczekaj, aż w systemie pojawią się semestry akademickie.
            </p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state student-tasks-empty-state">
            <p className="empty-state-title">Brak zadań w tej zakładce</p>
            <p className="home-section-subtitle">
              Zmień zakładkę lub semestr albo poczekaj, aż prowadzący opublikuje zadania.
            </p>
          </div>
        ) : (
          <>
            <div className="student-global-task-list">
              {tasks.map((task) => (
                <StudentGlobalTaskRow
                  key={`${task.courseId}-${task.id}`}
                  tab={activeTab}
                  task={task}
                />
              ))}
            </div>
            {activeTab !== "recent" ? (
              <Pagination
                currentPage={page}
                onPageChange={setPage}
                pageSize={pageSize}
                totalItems={totalCount}
                totalPages={totalPages}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
