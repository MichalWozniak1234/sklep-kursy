import { useEffect, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { Course } from "@/features/courses/types/course";

interface CourseEditionCourseFilterModalProps {
  courses: Course[];
  isOpen: boolean;
  onClose: () => void;
  onSelectCourseId: (value: string) => void;
  selectedCourseId: string;
}

export default function CourseEditionCourseFilterModal({
  courses,
  isOpen,
  onClose,
  onSelectCourseId,
  selectedCourseId,
}: CourseEditionCourseFilterModalProps) {
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSearchText("");
    }
  }, [isOpen]);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredCourses = courses.filter((course) =>
    `${course.code} ${course.title}`.toLowerCase().includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectCourseId(value);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz kurs">
      <div className="course-filter-modal">
        <Input
          id="courseEditionCourseModalSearch"
          label="Szukaj kursu"
          onValueChange={setSearchText}
          placeholder="Kod lub nazwa kursu"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          <button
            className={`course-filter-option${
              selectedCourseId === "" ? " is-selected" : ""
            }`}
            onClick={() => handleSelect("")}
            type="button"
          >
            <span className="course-filter-option-title">Wszystkie kursy</span>
            <span className="course-filter-option-meta">Wyczyść filtr kursu</span>
          </button>

          {filteredCourses.map((course) => (
            <button
              key={course.id}
              className={`course-filter-option${
                selectedCourseId === String(course.id) ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(String(course.id))}
              type="button"
            >
              <span className="course-filter-option-title">
                {course.code} - {course.title}
              </span>
              <span className="course-filter-option-meta">
                Aktywne wydania: {course.activeEditionCount} / Wszystkie: {course.editionCount}
              </span>
            </button>
          ))}

          {filteredCourses.length === 0 ? (
            <div className="empty-box">Brak kursów pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
