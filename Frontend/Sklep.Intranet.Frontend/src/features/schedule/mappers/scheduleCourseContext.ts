import type { CourseDelivery } from "@/features/courses/types/course";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import type { ScheduleCourseContextDto } from "@/features/schedule/types/schedule";

export function mapScheduleContextDeliveries(
  context: ScheduleCourseContextDto | null,
): CourseDelivery[] {
  if (!context) {
    return [];
  }

  return context.deliveries.map((delivery, index) => ({
    id: delivery.courseDeliveryId,
    subjectDeliveryId: 0,
    courseDeliveryFormId: 0,
    courseDeliveryFormName: delivery.formName,
    lecturers: delivery.lecturers.map((lecturer, lecturerIndex) => ({
      id: lecturerIndex,
      lecturerId: lecturer.lecturerId,
      lecturerFullName: lecturer.lecturerFullName,
      sortOrder: lecturer.sortOrder,
    })),
    durationMinutes: delivery.durationMinutes,
    sortOrder: index,
  }));
}

export function mapScheduleContextLecturers(
  context: ScheduleCourseContextDto | null,
): LecturerPickerItem[] {
  if (!context) {
    return [];
  }

  const byId = new Map<number, LecturerPickerItem>();
  for (const delivery of context.deliveries) {
    for (const lecturer of delivery.lecturers) {
      if (!byId.has(lecturer.lecturerId)) {
        byId.set(lecturer.lecturerId, {
          id: lecturer.lecturerId,
          fullName: lecturer.lecturerFullName,
          lecturerTitleName: "",
        });
      }
    }
  }

  return [...byId.values()];
}
