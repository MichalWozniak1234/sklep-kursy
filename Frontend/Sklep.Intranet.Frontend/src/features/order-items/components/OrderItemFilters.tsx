import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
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
  return (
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

        <Select
          id="orderItemCourseEditionId"
          label="Wydanie kursu"
          onValueChange={onCourseEditionIdChange}
          value={courseEditionId}
        >
          <option value="">Wszystkie</option>
          {courseEditions.map((courseEdition) => (
            <option key={courseEdition.id} value={courseEdition.id}>
              {formatCourseEditionOptionLabel(courseEdition)}
            </option>
          ))}
        </Select>
      </div>

      <div className="actions-row actions-row-end">
        <Button onClick={onRefresh}>Odswiez</Button>
      </div>
    </div>
  );
}
