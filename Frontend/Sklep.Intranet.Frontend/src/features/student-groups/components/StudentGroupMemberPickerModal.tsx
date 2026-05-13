import { useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { StudentGroupMemberPickerItem } from "@/features/student-groups/types/studentGroup";

interface StudentGroupMemberPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectStudentProfileId: (studentProfileId: number) => void;
  selectedStudentProfileId: number | null;
  students: StudentGroupMemberPickerItem[];
}

export default function StudentGroupMemberPickerModal({
  isOpen,
  onClose,
  onSelectStudentProfileId,
  selectedStudentProfileId,
  students,
}: StudentGroupMemberPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    if (!normalizedSearch) {
      return students;
    }

    return students.filter((student) =>
      `${student.studentNumber} ${student.studentFullName} ${student.studentEmail}`
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [searchText, students]);

  const handleSelect = (studentProfileId: number) => {
    onSelectStudentProfileId(studentProfileId);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz studenta">
      <div className="course-filter-modal">
        <Input
          id="studentGroupMemberModalSearch"
          label="Szukaj studenta"
          onValueChange={setSearchText}
          placeholder="Imie, nazwisko albo e-mail"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredUsers.map((student) => (
            <button
              key={student.studentProfileId}
              className={`course-filter-option${
                selectedStudentProfileId === student.studentProfileId ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(student.studentProfileId)}
              type="button"
            >
              <span className="course-filter-option-title">
                {student.studentFullName || student.studentEmail || student.userId}
              </span>
              <span className="course-filter-option-meta">
                {[student.studentNumber, student.studentEmail].filter(Boolean).join(" | ")}
              </span>
            </button>
          ))}

          {filteredUsers.length === 0 ? (
            <div className="empty-box">Brak studentow pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
