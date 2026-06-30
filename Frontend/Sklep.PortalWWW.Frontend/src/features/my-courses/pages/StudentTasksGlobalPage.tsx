import { useEffect, useRef, useState } from "react";
import StudentGlobalTaskRow from "@/features/my-courses/components/StudentGlobalTaskRow";
import { useStudentTasksPage } from "@/features/my-courses/hooks/useStudentTasksPage";
import type { StudentGlobalTasksTab } from "@/features/my-courses/api/studentTasksApi";
import { formatProgramSemesterFilterLabel } from "@/features/my-courses/types/myCourseFilters";

const TASK_TABS: { key: StudentGlobalTasksTab; label: string }[] = [
  { key: "pending", label: "Do zaliczenia i oceny" },
  { key: "recent", label: "Ostatnio ocenione" },
  { key: "incomplete", label: "Niezrealizowane" },
];

export default function StudentTasksGlobalPage() {
  const {
    tasks,
    programSemesters,
    filters,
    activeTab,
    selectedSemesterFilterLabel,
    listBarTitle,
    isLoading,
    isFiltersLoading,
    error,
    setProgramSemesterNumber,
    setActiveTab,
  } = useStudentTasksPage();

  const [isSemesterMenuOpen, setIsSemesterMenuOpen] = useState(false);
  const semesterMenuRef = useRef<HTMLDivElement>(null);
  const isBusy = isLoading || isFiltersLoading;
  const hasSemesterFilter = programSemesters.length > 0 && filters.programSemesterNumber != null;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        semesterMenuRef.current &&
        !semesterMenuRef.current.contains(event.target as Node)
      ) {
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
        <h1 className="student-tasks-global-header__title">
          Zadania — {selectedSemesterFilterLabel}
        </h1>

        {hasSemesterFilter ? (
          <div className="student-tasks-semester-picker" ref={semesterMenuRef}>
            <button
              type="button"
              className="student-tasks-semester-picker__trigger"
              aria-expanded={isSemesterMenuOpen}
              aria-haspopup="listbox"
              disabled={isFiltersLoading}
              onClick={() => {
                setIsSemesterMenuOpen((open) => !open);
              }}
            >
              Wybierz semestr
              <i className="bi bi-chevron-down" aria-hidden="true" />
            </button>

            {isSemesterMenuOpen ? (
              <ul className="student-tasks-semester-picker__menu" role="listbox">
                {programSemesters.map((semester) => (
                  <li key={semester.semesterNumber}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={filters.programSemesterNumber === semester.semesterNumber}
                      className={
                        filters.programSemesterNumber === semester.semesterNumber
                          ? "is-selected"
                          : undefined
                      }
                      onClick={() => {
                        setProgramSemesterNumber(semester.semesterNumber);
                        setIsSemesterMenuOpen(false);
                      }}
                    >
                      {formatProgramSemesterFilterLabel(semester)}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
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
        ) : !hasSemesterFilter ? (
          <div className="empty-state student-tasks-empty-state">
            <p className="empty-state-title">Brak semestru do wyświetlenia</p>
            <p className="home-section-subtitle">
              Zadania pojawią się po przypisaniu planu studiów i semestru akademickiego.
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
          <div className="student-global-task-list">
            {tasks.map((task) => (
              <StudentGlobalTaskRow
                key={`${task.courseId}-${task.id}`}
                tab={activeTab}
                task={task}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
