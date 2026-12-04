import { useState } from "react";
import CoursePickerModal from "@/features/courses/components/CoursePickerModal";
import type { CourseListItem } from "@/features/courses/types/course";
import type { ScheduleCourseListItemDto } from "@/features/schedule/types/schedule";

interface ScheduleWizardCoursePickerFieldProps {
  disabled?: boolean;
  onChange: (courseId: number, course?: ScheduleCourseListItemDto) => void;
  selectedCourse: ScheduleCourseListItemDto | null;
  semesterId: number;
}

function mapCourseListItemToScheduleCourse(course: CourseListItem): ScheduleCourseListItemDto {
  return {
    id: course.id,
    code: course.code,
    subjectTitle: course.subjectTitle,
    semesterId: course.semesterId,
    semesterName: course.semesterName,
    deliveryModeId: null,
    deliveryModeName: "",
    hasMissingHours: false,
  };
}

export default function ScheduleWizardCoursePickerField({
  disabled = false,
  onChange,
  selectedCourse,
  semesterId,
}: ScheduleWizardCoursePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);

  const triggerLabel = selectedCourse
    ? `${selectedCourse.code} — ${selectedCourse.subjectTitle}`
    : "Wybierz kurs";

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

      <CoursePickerModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onSelectCourse={(course) => {
          if (!course) {
            return;
          }

          onChange(course.id, mapCourseListItemToScheduleCourse(course));
        }}
        selectedCourseId={selectedCourse ? String(selectedCourse.id) : ""}
        semesterId={semesterId > 0 ? semesterId : undefined}
      />
    </div>
  );
}
