import { useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import {
  formatCourseOptionLabel,
  type CourseListItem,
  type CoursePickerItem,
} from "@/features/courses/types/course";

type CourseFilterOption = CourseListItem | CoursePickerItem;

interface CourseFilterModalProps {
  courses: CourseFilterOption[];
  isOpen: boolean;
  onClose: () => void;
  onSelectCourseId: (value: string) => void;
  selectedCourseId: string;
  title?: string;
}

export default function CourseFilterModal({
  courses,
  isOpen,
  onClose,
  onSelectCourseId,
  selectedCourseId,
  title = "Wybierz kurs",
}: CourseFilterModalProps) {
  const [searchText, setSearchText] = useState("");

  const handleClose = () => {
    setSearchText("");
    onClose();
  };

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredCourses = courses.filter((course) =>
    [
      course.subjectCode,
      course.subjectTitle,
      course.code,
      course.semesterName,
      course.mainLecturerFullName,
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectCourseId(value);
    handleClose();
  };

  const getCourseMeta = (course: CourseFilterOption) => {
    if ("enrollmentCount" in course && "orderItemCount" in course) {
      return `Status: ${course.statusLabel} | Zapisy: ${course.enrollmentCount} | Pozycje: ${course.orderItemCount}`;
    }

    return `Status: ${course.statusLabel} | Wolne miejsca: ${course.availableSeats}`;
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title}>
      <div className="course-filter-modal">
        <Input
          id="courseModalSearch"
          label="Szukaj kursu"
          onValueChange={setSearchText}
          placeholder="Kod, przedmiot, semestr..."
          value={searchText}
        />

        <div className="course-filter-modal-list">
          <button
            className={`course-filter-option${selectedCourseId === "" ? " is-selected" : ""}`}
            onClick={() => handleSelect("")}
            type="button"
          >
            <span className="course-filter-option-title">Wszystkie kursy</span>
            <span className="course-filter-option-meta">Wyczysc filtr kursu</span>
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
              <span className="course-filter-option-title">{formatCourseOptionLabel(course)}</span>
              <span className="course-filter-option-meta">{getCourseMeta(course)}</span>
            </button>
          ))}

          {filteredCourses.length === 0 ? (
            <div className="empty-box">Brak kursow pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
