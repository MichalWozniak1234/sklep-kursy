import { useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { SubjectListItem } from "@/features/subjects/types/subject";

interface EnrollmentSubjectFilterModalProps {
  subjects: SubjectListItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelectSubjectId: (value: string) => void;
  selectedSubjectId: string;
}

export default function EnrollmentSubjectFilterModal({
  subjects,
  isOpen,
  onClose,
  onSelectSubjectId,
  selectedSubjectId,
}: EnrollmentSubjectFilterModalProps) {
  const [searchText, setSearchText] = useState("");

  const handleClose = () => {
    setSearchText("");
    onClose();
  };

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredSubjects = subjects.filter((subject) =>
    `${subject.code} ${subject.title}`.toLowerCase().includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectSubjectId(value);
    handleClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Wybierz przedmiot">
      <div className="course-filter-modal">
        <Input
          id="enrollmentSubjectModalSearch"
          label="Szukaj przedmiotu"
          onValueChange={setSearchText}
          placeholder="Kod lub nazwa przedmiotu"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          <button
            className={`course-filter-option${selectedSubjectId === "" ? " is-selected" : ""}`}
            onClick={() => handleSelect("")}
            type="button"
          >
            <span className="course-filter-option-title">Wszystkie przedmioty</span>
            <span className="course-filter-option-meta">Wyczysc filtr przedmiotu</span>
          </button>

          {filteredSubjects.map((subject) => (
            <button
              key={subject.id}
              className={`course-filter-option${
                selectedSubjectId === String(subject.id) ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(String(subject.id))}
              type="button"
            >
              <span className="course-filter-option-title">
                {subject.code} - {subject.title}
              </span>
              <span className="course-filter-option-meta">
                Aktywne kursy: {subject.activeCourseCount} / Wszystkie: {subject.courseCount}
              </span>
            </button>
          ))}

          {filteredSubjects.length === 0 ? (
            <div className="empty-box">Brak przedmiotow pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
