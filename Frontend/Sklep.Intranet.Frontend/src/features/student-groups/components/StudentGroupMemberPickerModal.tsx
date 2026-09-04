import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import type { StudentGroupMemberPickerItem } from "@/features/student-groups/types/studentGroup";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface StudentGroupMemberPickerModalProps {
  assignedStudentProfileIds: number[];
  isOpen: boolean;
  onClose: () => void;
  onSelectStudent: (student: StudentGroupMemberPickerItem) => void;
  selectedStudentProfileId: number | null;
  studentGroupId: number;
}

export default function StudentGroupMemberPickerModal({
  assignedStudentProfileIds,
  isOpen,
  onClose,
  onSelectStudent,
  selectedStudentProfileId,
  studentGroupId,
}: StudentGroupMemberPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [students, setStudents] = useState<StudentGroupMemberPickerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const assignedSet = new Set(assignedStudentProfileIds);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void studentGroupApi
      .getMemberPickerItems(studentGroupId, {
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setStudents(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading student group member picker items:", error);
        if (!cancelled) {
          setStudents(emptyPagedResult<StudentGroupMemberPickerItem>().items);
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
  }, [debouncedSearch, isOpen, page, studentGroupId]);

  const visibleStudents = students.filter((student) => !assignedSet.has(student.studentProfileId));

  const handleSelect = (student: StudentGroupMemberPickerItem) => {
    onSelectStudent(student);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz studenta">
      <div className="course-filter-modal">
        <Input
          id="studentGroupMemberModalSearch"
          label="Szukaj studenta"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: imię, nazwisko albo e-mail"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? visibleStudents.map((student) => (
                <button
                  key={student.studentProfileId}
                  className={`course-filter-option${
                    selectedStudentProfileId === student.studentProfileId ? " is-selected" : ""
                  }`}
                  onClick={() => handleSelect(student)}
                  type="button"
                >
                  <span className="course-filter-option-title">
                    {student.studentFullName || student.studentEmail || student.userId}
                  </span>
                  <span className="course-filter-option-meta">
                    {[student.studentNumber, student.studentEmail].filter(Boolean).join(" | ")}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && visibleStudents.length === 0 ? (
            <div className="empty-box">Brak studentow pasujących do wyszukiwania.</div>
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
