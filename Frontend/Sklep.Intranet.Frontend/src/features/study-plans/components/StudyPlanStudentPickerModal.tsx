import { useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { StudentPickerItem } from "@/features/students/types/student";

interface StudyPlanStudentPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectStudentProfileId: (studentProfileId: number) => void;
  selectedStudentProfileId: number | null;
  students: StudentPickerItem[];
}

export default function StudyPlanStudentPickerModal({
  isOpen,
  onClose,
  onSelectStudentProfileId,
  selectedStudentProfileId,
  students,
}: StudyPlanStudentPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  const filteredStudents = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    if (!normalizedSearch) {
      return students;
    }

    return students.filter((student) =>
      `${student.studentNumber} ${student.fullName} ${student.email ?? ""}`
        .toLowerCase()
        .includes(normalizedSearch),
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
          id="studyPlanStudentModalSearch"
          label="Szukaj studenta"
          onValueChange={setSearchText}
          placeholder="Numer albumu, imię lub nazwisko"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredStudents.map((student) => (
            <button
              className={`course-filter-option${
                selectedStudentProfileId === student.id ? " is-selected" : ""
              }`}
              key={student.id}
              onClick={() => handleSelect(student.id)}
              type="button"
            >
              <span className="course-filter-option-title">{student.fullName}</span>
              <span className="course-filter-option-meta">
                {[student.studentNumber, student.email].filter(Boolean).join(" | ")}
              </span>
            </button>
          ))}

          {filteredStudents.length === 0 ? (
            <div className="empty-box">Brak studentów pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
