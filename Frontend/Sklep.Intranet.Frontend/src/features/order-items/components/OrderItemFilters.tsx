import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import CoursePickerModal from "@/features/courses/components/CoursePickerModal";
import { formatCourseOptionLabel, type CourseListItem } from "@/features/courses/types/course";

interface OrderItemFiltersProps {
  courseId: string;
  onCourseIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function OrderItemFilters({
  courseId,
  onCourseIdChange,
  onRefresh,
  onSearchTextChange,
  searchText,
}: OrderItemFiltersProps) {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseListItem | null>(null);

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-subjects">
          <Input
            containerClassName="field-wide"
            id="orderItemSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Od 3 znaków: numer zamówienia, kod kursu, nazwa"
            value={searchText}
          />

          <div className="field">
            <label htmlFor="orderItemCourseIdTrigger">Kurs</label>
            <button
              className="field-trigger-button"
              id="orderItemCourseIdTrigger"
              onClick={() => setIsCourseModalOpen(true)}
              type="button"
            >
              {selectedCourse && String(selectedCourse.id) === courseId
                ? formatCourseOptionLabel(selectedCourse)
                : courseId
                  ? "Wybrany kurs"
                  : "Wszystkie"}
            </button>
          </div>
        </div>

        <div className="actions-row actions-row-end">
          <Button onClick={onRefresh}>Odswiez</Button>
        </div>
      </div>

      <CoursePickerModal
        allowClear
        clearLabel="Wszystkie kursy"
        clearMeta="Wyczysc filtr kursu"
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSelectCourse={(course) => {
          setSelectedCourse(course);
          onCourseIdChange(course ? String(course.id) : "");
        }}
        selectedCourseId={courseId}
      />
    </>
  );
}
