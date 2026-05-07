import { useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type {
  SubjectCourseSetupItem,
  SubjectListItem,
} from "@/features/subjects/types/subject";

type CourseSubjectFilterItem = SubjectListItem | SubjectCourseSetupItem;

interface CourseSubjectFilterModalProps {
  subjects: CourseSubjectFilterItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelectSubjectId: (value: string) => void;
  selectedSubjectId: string;
  allowClear?: boolean;
  clearLabel?: string;
  clearMeta?: string;
}

export default function CourseSubjectFilterModal({
  subjects,
  isOpen,
  onClose,
  onSelectSubjectId,
  selectedSubjectId,
  allowClear = false,
  clearLabel = "Wszystkie przedmioty",
  clearMeta = "Wyczysc filtr przedmiotu",
}: CourseSubjectFilterModalProps) {
  const [searchText, setSearchText] = useState("");

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredSubjects = subjects.filter((subject) =>
    `${subject.code} ${subject.title}`.toLowerCase().includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectSubjectId(value);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz przedmiot">
      <div className="course-filter-modal">
        <Input
          id="courseSubjectModalSearch"
          label="Szukaj przedmiotu"
          onValueChange={setSearchText}
          placeholder="Kod lub nazwa przedmiotu"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {allowClear ? (
            <button
              className={`course-filter-option${selectedSubjectId === "" ? " is-selected" : ""}`}
              onClick={() => handleSelect("")}
              type="button"
            >
              <span className="course-filter-option-title">{clearLabel}</span>
              <span className="course-filter-option-meta">{clearMeta}</span>
            </button>
          ) : null}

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
                {"activeCourseCount" in subject
                  ? `Aktywne kursy: ${subject.activeCourseCount} / Wszystkie: ${subject.courseCount}`
                  : "Wybierz przedmiot"}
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
