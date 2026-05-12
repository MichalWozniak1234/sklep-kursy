import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { CourseListItem } from "@/features/courses/types/course";

interface CourseGroupFiltersProps {
  activeFilter: string;
  courses: CourseListItem[];
  isCreateDisabled: boolean;
  onActiveFilterChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onSelectedCourseIdChange: (value: string) => void;
  searchText: string;
  selectedCourseId: string;
}

export default function CourseGroupFilters({
  activeFilter,
  courses,
  isCreateDisabled,
  onActiveFilterChange,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onSelectedCourseIdChange,
  searchText,
  selectedCourseId,
}: CourseGroupFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid">
        <Input
          containerClassName="field-wide"
          id="courseGroupSearch"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Kurs lub nazwa grupy"
          value={searchText}
        />
        <Select
          id="courseGroupCourseFilter"
          label="Kurs"
          onValueChange={onSelectedCourseIdChange}
          value={selectedCourseId}
        >
          <option value="">Wszystkie kursy</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} | {course.subjectCode} - {course.subjectTitle}
            </option>
          ))}
        </Select>
        <Select
          id="courseGroupActiveFilter"
          label="Status"
          onValueChange={onActiveFilterChange}
          value={activeFilter}
        >
          <option value="">Wszystkie</option>
          <option value="true">Aktywne</option>
          <option value="false">Nieaktywne</option>
        </Select>
      </div>

      <div className="actions-row filters-actions-row">
        <Button onClick={onCreate} disabled={isCreateDisabled}>
          Dodaj
        </Button>
        <div className="filters-actions-group">
          <Button onClick={onRefresh} disabled={isCreateDisabled}>
            Odswiez
          </Button>
        </div>
      </div>
    </div>
  );
}
