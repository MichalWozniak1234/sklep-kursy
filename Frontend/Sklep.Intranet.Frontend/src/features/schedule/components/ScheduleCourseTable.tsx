import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { ScheduleCourseListItemDto } from "@/features/schedule/types/schedule";
import type { ScheduleCourseSortKey } from "@/features/schedule/hooks/useSchedulePage";
import type { SortDirection } from "@/hooks/useSortableList";

interface ScheduleCourseTableProps {
  courses: ScheduleCourseListItemDto[];
  isLoading: boolean;
  onPageChange?: (page: number) => void;
  onSelectCourse: (course: ScheduleCourseListItemDto) => void;
  onSortChange: (sortKey: ScheduleCourseSortKey) => void;
  page?: number;
  selectedCourseId: number | null;
  sortDirection: SortDirection;
  sortKey: ScheduleCourseSortKey;
  totalCount?: number;
}

const tableColumns = [
  sortableColumn<ScheduleCourseListItemDto, ScheduleCourseSortKey>("id", "Id", (course) => course.id),
  sortableColumn<ScheduleCourseListItemDto, ScheduleCourseSortKey>("code", "Kod", (course) => (
    <span className="schedule-course-code">{course.code}</span>
  )),
  sortableColumn<ScheduleCourseListItemDto, ScheduleCourseSortKey>(
    "subjectTitle",
    "Przedmiot",
    (course) => <span className="schedule-course-title">{course.subjectTitle}</span>
  ),
  sortableColumn<ScheduleCourseListItemDto, ScheduleCourseSortKey>(
    "deliveryModeName",
    "Tryb",
    (course) => <span className="schedule-course-mode">{course.deliveryModeName || "-"}</span>
  ),
];

export default function ScheduleCourseTable({
  courses,
  isLoading,
  onPageChange,
  onSelectCourse,
  onSortChange,
  page,
  selectedCourseId,
  sortDirection,
  sortKey,
  totalCount,
}: ScheduleCourseTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      emptyMessage="Brak kursów."
      getRowClassName={(course) =>
        course.hasMissingHours ? "schedule-course-missing-hours" : undefined
      }
      getRowId={(course) => course.id}
      isLoading={isLoading}
      items={courses}
      onSelectRow={onSelectCourse}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedCourseId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
