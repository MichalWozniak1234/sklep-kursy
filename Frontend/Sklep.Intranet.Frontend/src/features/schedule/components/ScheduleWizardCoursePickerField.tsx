import { useCallback, useEffect, useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import ScheduleCourseTable from "@/features/schedule/components/ScheduleCourseTable";
import type { ScheduleCourseSortKey } from "@/features/schedule/hooks/useSchedulePage";
import type { ScheduleCourseListItemDto } from "@/features/schedule/types/schedule";
import { useSortableList } from "@/hooks/useSortableList";

const scheduleCourseSortComparators: Record<
  ScheduleCourseSortKey,
  (left: ScheduleCourseListItemDto, right: ScheduleCourseListItemDto) => number
> = {
  id: (left, right) => left.id - right.id,
  code: (left, right) => left.code.localeCompare(right.code),
  subjectTitle: (left, right) => left.subjectTitle.localeCompare(right.subjectTitle),
  deliveryModeName: (left, right) => left.deliveryModeName.localeCompare(right.deliveryModeName),
};

interface ScheduleWizardCoursePickerFieldProps {
  courses: ScheduleCourseListItemDto[];
  disabled?: boolean;
  onChange: (courseId: number) => void;
  selectedCourseId: number;
}

export default function ScheduleWizardCoursePickerField({
  courses,
  disabled = false,
  onChange,
  selectedCourseId,
}: ScheduleWizardCoursePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showOnlyUnscheduled, setShowOnlyUnscheduled] = useState(false);

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );

  const filterCourse = useCallback(
    (course: ScheduleCourseListItemDto) => {
      const query = searchText.trim().toLocaleLowerCase("pl-PL");
      const code = (course.code ?? "").toLocaleLowerCase("pl-PL");
      const title = (course.subjectTitle ?? "").toLocaleLowerCase("pl-PL");
      const deliveryMode = (course.deliveryModeName ?? "").toLocaleLowerCase("pl-PL");
      const matchesSearch =
        !query || code.includes(query) || title.includes(query) || deliveryMode.includes(query);
      const matchesUnscheduled = !showOnlyUnscheduled || course.hasMissingHours;
      return matchesSearch && matchesUnscheduled;
    },
    [searchText, showOnlyUnscheduled]
  );

  const {
    items: filteredCourses,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<ScheduleCourseListItemDto, ScheduleCourseSortKey>({
    compareMap: scheduleCourseSortComparators,
    filterItem: filterCourse,
    initialSortDirection: "desc",
    initialSortKey: "code",
    items: courses,
    numericKeys: ["id"],
  });

  useEffect(() => {
    if (isOpen) {
      setSearchText("");
      setShowOnlyUnscheduled(false);
    }
  }, [isOpen]);

  const triggerLabel = selectedCourse
    ? `${selectedCourse.code} — ${selectedCourse.subjectTitle}`
    : "Wybierz kurs";

  const handleSelectCourse = (course: ScheduleCourseListItemDto) => {
    onChange(course.id);
    setIsOpen(false);
  };

  return (
    <div className="field schedule-wizard-course-picker-field">
      <button
        className="field-trigger-button schedule-filter-modal-trigger"
        disabled={disabled}
        id="wizardCourseTrigger"
        onClick={() => setIsOpen(true)}
        type="button"
      >
        <span>{triggerLabel}</span>
        <span aria-hidden="true">...</span>
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Wybierz kurs">
        <div className="schedule-wizard-course-picker-modal">
          <Input
            id="wizardCourseSearch"
            label="Wyszukiwanie"
            onValueChange={setSearchText}
            placeholder="Kod, przedmiot..."
            value={searchText}
          />

          <label className="checkbox-field schedule-course-unscheduled-filter">
            <input
              checked={showOnlyUnscheduled}
              onChange={(event) => setShowOnlyUnscheduled(event.target.checked)}
              type="checkbox"
            />
            <span>Pokaz nie ułożone</span>
          </label>

          <ScheduleCourseTable
            courses={filteredCourses}
            isLoading={false}
            onSelectCourse={handleSelectCourse}
            onSortChange={handleSortChange}
            selectedCourseId={selectedCourseId > 0 ? selectedCourseId : null}
            sortDirection={sortDirection}
            sortKey={sortKey}
          />
        </div>
      </Modal>
    </div>
  );
}
