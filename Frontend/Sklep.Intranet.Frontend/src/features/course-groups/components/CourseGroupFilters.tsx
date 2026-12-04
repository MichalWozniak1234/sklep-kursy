import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import CoursePickerModal from "@/features/courses/components/CoursePickerModal";
import { formatCourseOptionLabel, type CourseListItem } from "@/features/courses/types/course";

interface CourseGroupFiltersProps {
  activeFilter: string;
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
  isCreateDisabled,
  onActiveFilterChange,
  onCreate,
  onRefresh,
  onSearchTextChange,
  onSelectedCourseIdChange,
  searchText,
  selectedCourseId,
}: CourseGroupFiltersProps) {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<CourseListItem | null>(null);
  const selectedCourseLabel = useMemo(() => {
    if (!selectedCourseId) {
      return "Wszystkie kursy";
    }

    if (selectedCourse && String(selectedCourse.id) === selectedCourseId) {
      return formatCourseOptionLabel(selectedCourse);
    }

    return "Wybrany kurs";
  }, [selectedCourse, selectedCourseId]);

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid">
          <Input
            containerClassName="field-wide"
            id="courseGroupSearch"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Od 3 znaków: kurs lub nazwa grupy"
            value={searchText}
          />
          <div className="field">
            <label htmlFor="courseGroupCourseFilterTrigger">Kurs</label>
            <button
              className="field-trigger-button"
              id="courseGroupCourseFilterTrigger"
              onClick={() => setIsCourseModalOpen(true)}
              type="button"
            >
              {selectedCourseLabel}
            </button>
          </div>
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

      <CoursePickerModal
        allowClear
        clearLabel="Wszystkie kursy"
        clearMeta="Wyczysc filtr kursu"
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSelectCourse={(course) => {
          setSelectedCourse(course);
          onSelectedCourseIdChange(course ? String(course.id) : "");
        }}
        selectedCourseId={selectedCourseId}
      />
    </>
  );
}
