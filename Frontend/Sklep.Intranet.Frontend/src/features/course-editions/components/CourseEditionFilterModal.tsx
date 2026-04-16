import { useEffect, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import {
  formatCourseEditionOptionLabel,
  type CourseEdition,
} from "@/features/course-editions/types/courseEdition";

interface CourseEditionFilterModalProps {
  courseEditions: CourseEdition[];
  isOpen: boolean;
  onClose: () => void;
  onSelectCourseEditionId: (value: string) => void;
  selectedCourseEditionId: string;
  title?: string;
}

export default function CourseEditionFilterModal({
  courseEditions,
  isOpen,
  onClose,
  onSelectCourseEditionId,
  selectedCourseEditionId,
  title = "Wybierz wydanie kursu",
}: CourseEditionFilterModalProps) {
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSearchText("");
    }
  }, [isOpen]);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredCourseEditions = courseEditions.filter((courseEdition) =>
    [
      courseEdition.courseCode,
      courseEdition.courseTitle,
      courseEdition.editionCode,
      courseEdition.semesterName,
      courseEdition.mainLecturerFullName,
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectCourseEditionId(value);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="course-filter-modal">
        <Input
          id="courseEditionModalSearch"
          label="Szukaj wydania"
          onValueChange={setSearchText}
          placeholder="Kod kursu, nazwa, kod wydania, semestr..."
          value={searchText}
        />

        <div className="course-filter-modal-list">
          <button
            className={`course-filter-option${
              selectedCourseEditionId === "" ? " is-selected" : ""
            }`}
            onClick={() => handleSelect("")}
            type="button"
          >
            <span className="course-filter-option-title">Wszystkie wydania kursow</span>
            <span className="course-filter-option-meta">Wyczysc filtr wydania kursu</span>
          </button>

          {filteredCourseEditions.map((courseEdition) => (
            <button
              key={courseEdition.id}
              className={`course-filter-option${
                selectedCourseEditionId === String(courseEdition.id) ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(String(courseEdition.id))}
              type="button"
            >
              <span className="course-filter-option-title">
                {formatCourseEditionOptionLabel(courseEdition)}
              </span>
              <span className="course-filter-option-meta">
                Status: {courseEdition.statusLabel} | Zapisy: {courseEdition.enrollmentCount} |
                Pozycje: {courseEdition.orderItemCount}
              </span>
            </button>
          ))}

          {filteredCourseEditions.length === 0 ? (
            <div className="empty-box">Brak wydan kursow pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
