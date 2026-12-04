import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { courseApi } from "@/features/courses/api/courseApi";
import type { CourseListItem } from "@/features/courses/types/course";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface CoursePickerModalProps {
  allowClear?: boolean;
  clearLabel?: string;
  clearMeta?: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectCourse: (course: CourseListItem | null) => void;
  selectedCourseId: string;
  semesterId?: number;
  subjectId?: number;
}

export default function CoursePickerModal({
  allowClear = false,
  clearLabel = "Bez kursu",
  clearMeta = "Wyczyść przypisany kurs",
  isOpen,
  onClose,
  onSelectCourse,
  selectedCourseId,
  semesterId,
  subjectId,
}: CoursePickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [setPage, semesterId, subjectId]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void courseApi
      .getCourseList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
        semesterId: semesterId && semesterId > 0 ? semesterId : undefined,
        subjectId: subjectId && subjectId > 0 ? subjectId : undefined,
        isActive: true,
        sortKey: "code",
        sortDirection: "asc",
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setCourses(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading course picker items:", error);
        if (!cancelled) {
          setCourses(emptyPagedResult<CourseListItem>().items);
          setTotalCount(0);
          setTotalPages(0);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, isOpen, page, semesterId, subjectId]);

  const handleSelect = (course: CourseListItem | null) => {
    onSelectCourse(course);
    onClose();
  };

  return (
    <Modal
      dialogClassName="modal-dialog--schedule-picker"
      isOpen={isOpen}
      nested
      onClose={onClose}
      title="Wybierz kurs"
    >
      <div className="course-filter-modal">
        <Input
          id="coursePickerModalSearch"
          label="Szukaj kursu"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: kod albo nazwa przedmiotu"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {allowClear ? (
            <button
              className={`course-filter-option${selectedCourseId === "" ? " is-selected" : ""}`}
              onClick={() => handleSelect(null)}
              type="button"
            >
              <span className="course-filter-option-title">{clearLabel}</span>
              <span className="course-filter-option-meta">{clearMeta}</span>
            </button>
          ) : null}

          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? courses.map((course) => (
                <button
                  key={course.id}
                  className={`course-filter-option${
                    selectedCourseId === String(course.id) ? " is-selected" : ""
                  }`}
                  onClick={() => handleSelect(course)}
                  type="button"
                >
                  <span className="course-filter-option-title">
                    {course.subjectTitle} ({course.code})
                  </span>
                  <span className="course-filter-option-meta">
                    {[course.semesterName, course.mainLecturerFullName].filter(Boolean).join(" · ") ||
                      "(brak danych)"}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && courses.length === 0 ? (
            <div className="empty-box">Brak kursów pasujących do wyszukiwania.</div>
          ) : null}
        </div>

        <PickerPagination
          currentPage={page}
          onPageChange={setPage}
          totalCount={totalCount}
          totalPages={totalPages}
        />
      </div>
    </Modal>
  );
}
