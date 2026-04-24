import { useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import {
  formatCourseOptionLabel,
  isCourseAvailableForOrder,
  type Course,
} from "@/features/courses/types/course";

interface OrderCoursePickerModalProps {
  blockedCourseIds: number[];
  courses: Course[];
  isOpen: boolean;
  onClose: () => void;
  onSelectCourseId: (value: string) => void;
  selectedCourseId: string;
}

export default function OrderCoursePickerModal({
  blockedCourseIds,
  courses,
  isOpen,
  onClose,
  onSelectCourseId,
  selectedCourseId,
}: OrderCoursePickerModalProps) {
  const [searchText, setSearchText] = useState("");

  const handleClose = () => {
    setSearchText("");
    onClose();
  };

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredCourses = useMemo(
    () =>
      courses.filter((course) =>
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
      ),
    [courses, normalizedSearch]
  );

  const handleSelect = (value: string) => {
    onSelectCourseId(value);
    handleClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Wybierz kurs">
      <div className="course-filter-modal">
        <Input
          id="orderCourseModalSearch"
          label="Szukaj kursu"
          onValueChange={setSearchText}
          placeholder="Kod, przedmiot, semestr..."
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredCourses.map((course) => {
            const isSelected = selectedCourseId === String(course.id);
            const isBlocked = blockedCourseIds.includes(course.id);
            const isDisabled = (!isCourseAvailableForOrder(course) || isBlocked) && !isSelected;
            const availabilityLabel = course.isSoldOut
              ? "Brak miejsc"
              : `Wolne miejsca: ${course.availableSeats}`;
            const duplicateLabel = isBlocked ? " | Kurs juz jest wybrany lub kupiony" : "";

            return (
              <button
                key={course.id}
                className={`course-filter-option${isSelected ? " is-selected" : ""}${
                  isDisabled ? " is-disabled" : ""
                }`}
                onClick={() => handleSelect(String(course.id))}
                type="button"
                disabled={isDisabled}
              >
                <span className="course-filter-option-title">{formatCourseOptionLabel(course)}</span>
                <span className="course-filter-option-meta">
                  Status: {course.statusLabel} | {availabilityLabel}
                  {duplicateLabel}
                </span>
              </button>
            );
          })}

          {filteredCourses.length === 0 ? (
            <div className="empty-box">Brak kursów pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
