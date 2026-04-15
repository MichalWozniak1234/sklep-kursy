import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Course } from "@/features/courses/types/course";

interface OrderItemFiltersProps {
  courseId: string;
  courses: Course[];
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
          id="orderItemCourseId"
          label="Kurs"
          onValueChange={onCourseIdChange}
          value={courseId}
        >
          <option value="">Wszystkie</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} - {course.title}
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
