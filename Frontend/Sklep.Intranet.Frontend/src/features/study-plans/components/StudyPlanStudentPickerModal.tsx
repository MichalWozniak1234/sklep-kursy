import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { studentApi } from "@/features/students/api/studentApi";
import type { StudentPickerItem } from "@/features/students/types/student";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface StudyPlanStudentPickerModalProps {
  excludeStudentProfileIds: number[];
  excludeStudyPlanId?: number | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectStudent: (student: StudentPickerItem) => void;
  selectedStudentProfileId: number | null;
}

export default function StudyPlanStudentPickerModal({
  excludeStudentProfileIds,
  excludeStudyPlanId,
  isOpen,
  onClose,
  onSelectStudent,
  selectedStudentProfileId,
}: StudyPlanStudentPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [students, setStudents] = useState<StudentPickerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const excludeKey = excludeStudentProfileIds.slice().sort((left, right) => left - right).join(",");

  useEffect(() => {
    setPage(1);
  }, [excludeKey, setPage]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    const excluded = new Set(
      excludeKey
        .split(",")
        .filter(Boolean)
        .map((value) => Number(value)),
    );

    void studentApi
      .getStudentPickerItems({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
        excludeStudyPlanId: excludeStudyPlanId || undefined,
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setStudents(data.items.filter((student) => !excluded.has(student.id)));
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading student picker items:", error);
        if (!cancelled) {
          setStudents(emptyPagedResult<StudentPickerItem>().items);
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
  }, [debouncedSearch, excludeKey, excludeStudyPlanId, isOpen, page]);

  const handleSelect = (student: StudentPickerItem) => {
    onSelectStudent(student);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz studenta">
      <div className="course-filter-modal">
        <Input
          id="studyPlanStudentModalSearch"
          label="Szukaj studenta"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: numer albumu, imię, nazwisko albo e-mail"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? students.map((student) => (
                <button
                  className={`course-filter-option${
                    selectedStudentProfileId === student.id ? " is-selected" : ""
                  }`}
                  key={student.id}
                  onClick={() => handleSelect(student)}
                  type="button"
                >
                  <span className="course-filter-option-title">{student.fullName}</span>
                  <span className="course-filter-option-meta">
                    {[student.studentNumber, student.email].filter(Boolean).join(" | ")}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && students.length === 0 ? (
            <div className="empty-box">Brak studentów pasujących do wyszukiwania.</div>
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
