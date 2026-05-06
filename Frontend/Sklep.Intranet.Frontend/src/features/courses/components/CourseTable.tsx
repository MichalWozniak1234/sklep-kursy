import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { CourseListItem } from "@/features/courses/types/course";
import type {
  CourseSortDirection,
  CourseSortKey,
} from "@/features/courses/types/courseForm";
import { formatMoney } from "@/utils/format";

interface CourseTableProps {
  courses: CourseListItem[];
  isLoading: boolean;
  onSelectCourse: (course: CourseListItem) => void;
  onSortChange: (sortKey: CourseSortKey) => void;
  resetToFirstPageKey: number;
  selectedCourseId: number | null;
  sortDirection: CourseSortDirection;
  sortKey: CourseSortKey;
}

const tableColumns = [
  sortableColumn<CourseListItem, CourseSortKey>("id", "Id", (course) => course.id),
  sortableColumn<CourseListItem, CourseSortKey>("code", "Kod", (course) => course.code),
  sortableColumn<CourseListItem, CourseSortKey>("subjectTitle", "Przedmiot", (course) =>
    `${course.subjectCode} - ${course.subjectTitle}`
  ),
  sortableColumn<CourseListItem, CourseSortKey>("semesterName", "Semestr", (course) => course.semesterName),
  sortableColumn<CourseListItem, CourseSortKey>("mainLecturerFullName", "Opiekun", (course) =>
    course.mainLecturerFullName || "-"
  ),
  sortableColumn<CourseListItem, CourseSortKey>("statusLabel", "Status", (course) => course.statusLabel),
  sortableColumn<CourseListItem, CourseSortKey>("isPromoted", "Promowany", (course) =>
    course.isPromoted ? "Tak" : "Nie"
  ),
  sortableColumn<CourseListItem, CourseSortKey>("price", "Cena", (course) =>
    formatMoney(course.price, "PLN")
  ),
  sortableColumn<CourseListItem, CourseSortKey>("isActive", "Aktywny", (course) =>
    course.isActive ? "Tak" : "Nie"
  ),
];

export default function CourseTable({
  courses,
  isLoading,
  onSelectCourse,
  onSortChange,
  resetToFirstPageKey,
  selectedCourseId,
  sortDirection,
  sortKey,
}: CourseTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(course) => course.id}
      isLoading={isLoading}
      items={courses}
      onSelectRow={onSelectCourse}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedCourseId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
