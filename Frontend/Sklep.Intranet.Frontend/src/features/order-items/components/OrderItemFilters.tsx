import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import CourseEditionFilterModal from "@/features/course-editions/components/CourseEditionFilterModal";
import {
  formatCourseEditionOptionLabel,
  type CourseEdition,
} from "@/features/course-editions/types/courseEdition";

interface OrderItemFiltersProps {
  courseEditionId: string;
  courseEditions: CourseEdition[];
  onCourseEditionIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  searchText: string;
}

export default function OrderItemFilters({
  courseEditionId,
  courseEditions,
  onCourseEditionIdChange,
  onRefresh,
  onSearchTextChange,
  searchText,
}: OrderItemFiltersProps) {
  const [isCourseEditionModalOpen, setIsCourseEditionModalOpen] = useState(false);
  const selectedCourseEdition =
    courseEditions.find((courseEdition) => String(courseEdition.id) === courseEditionId) ??
    null;

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-courses">
          <Input
            containerClassName="field-wide"
            id="orderItemSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Numer zamowienia, kod kursu, nazwa kursu..."
            value={searchText}
          />

          <div className="field">
            <label htmlFor="orderItemCourseEditionIdTrigger">Wydanie kursu</label>
            <button
              className="field-trigger-button"
              id="orderItemCourseEditionIdTrigger"
              onClick={() => setIsCourseEditionModalOpen(true)}
              type="button"
            >
              {selectedCourseEdition
                ? formatCourseEditionOptionLabel(selectedCourseEdition)
                : "Wszystkie"}
            </button>
          </div>
        </div>

        <div className="actions-row actions-row-end">
          <Button onClick={onRefresh}>Odswiez</Button>
        </div>
      </div>

      <CourseEditionFilterModal
        courseEditions={courseEditions}
        isOpen={isCourseEditionModalOpen}
        onClose={() => setIsCourseEditionModalOpen(false)}
        onSelectCourseEditionId={onCourseEditionIdChange}
        selectedCourseEditionId={courseEditionId}
      />
    </>
  );
}
