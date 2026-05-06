import { useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import {
  formatCourseOptionLabel,
  isCourseAvailableForOrder,
  type CoursePickerItem,
} from "@/features/courses/types/course";

interface OrderCoursePickerModalProps {
  blockedCourseIds: number[];
  courses: CoursePickerItem[];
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
  const selectedCourse = useMemo(
    () => courses.find((course) => String(course.id) === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );
  const filteredCourses = useMemo(() => {
    const availableCourses = courses.filter((course) => {
      const isSelected = selectedCourseId === String(course.id);
      const isBlocked = blockedCourseIds.includes(course.id);

      if (isSelected) {
        return true;
      }

      return isCourseAvailableForOrder(course) && !isBlocked;
    });

    const matchingCourses = availableCourses.filter((course) =>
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

    if (
      selectedCourse &&
      !matchingCourses.some((course) => course.id === selectedCourse.id) &&
      [
        selectedCourse.subjectCode,
        selectedCourse.subjectTitle,
        selectedCourse.code,
        selectedCourse.semesterName,
        selectedCourse.mainLecturerFullName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch)
    ) {
      return [selectedCourse, ...matchingCourses];
    }

    return matchingCourses;
  }, [blockedCourseIds, courses, normalizedSearch, selectedCourse, selectedCourseId]);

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
            const availabilityLabel = course.availableSeats <= 0
              ? "Brak miejsc"
              : `Wolne miejsca: ${course.availableSeats}`;
            const selectedLabel =
              isSelected && !isCourseAvailableForOrder(course)
                ? " | Obecnie wybrany kurs nie jest juz dostepny do nowych zapisow"
                : "";

            return (
              <button
                key={course.id}
                className={`course-filter-option${isSelected ? " is-selected" : ""}`}
                onClick={() => handleSelect(String(course.id))}
                type="button"
              >
                <span className="course-filter-option-title">{formatCourseOptionLabel(course)}</span>
                <span className="course-filter-option-meta">
                  Status: {course.statusLabel} | {availabilityLabel}
                  {selectedLabel}
                </span>
              </button>
            );
          })}

          {filteredCourses.length === 0 ? (
            <div className="empty-box">
              {normalizedSearch
                ? "Brak dostepnych kursow pasujacych do wyszukiwania."
                : "Brak dostepnych kursow, ktore mozna dodac do zamowienia."}
            </div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
