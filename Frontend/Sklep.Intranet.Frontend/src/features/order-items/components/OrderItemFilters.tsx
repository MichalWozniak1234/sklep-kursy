import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import CourseFilterModal from "@/features/courses/components/CourseFilterModal";
import { formatCourseOptionLabel, type CoursePickerItem } from "@/features/courses/types/course";

interface OrderItemFiltersProps {
  courseId: string;
  courses: CoursePickerItem[];
  onCourseIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function OrderItemFilters({
  courseId,
  courses,
  onCourseIdChange,
  onRefresh,
  onSearchTextChange,
  searchText,
}: OrderItemFiltersProps) {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const selectedCourse = courses.find((course) => String(course.id) === courseId) ?? null;

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-subjects">
          <Input
            containerClassName="field-wide"
            id="orderItemSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Numer zamowienia, kod kursu, nazwa kursu..."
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
              {selectedCourse ? formatCourseOptionLabel(selectedCourse) : "Wszystkie"}
            </button>
          </div>
        </div>

        <div className="actions-row actions-row-end">
          <Button onClick={onRefresh}>Odswiez</Button>
        </div>
      </div>

      <CourseFilterModal
        courses={courses}
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSelectCourseId={onCourseIdChange}
        selectedCourseId={courseId}
      />
    </>
  );
}
