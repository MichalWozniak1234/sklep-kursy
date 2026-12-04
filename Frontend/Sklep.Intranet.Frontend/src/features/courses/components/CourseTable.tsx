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
  onPageChange: (page: number) => void;
  onSelectCourse: (course: CourseListItem) => void;
  onSortChange: (sortKey: CourseSortKey) => void;
  page: number;
  selectedCourseId: number | null;
  sortDirection: CourseSortDirection;
  sortKey: CourseSortKey;
  totalCount: number;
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
  onPageChange,
  onSelectCourse,
  onSortChange,
  page,
  selectedCourseId,
  sortDirection,
  sortKey,
  totalCount,
}: CourseTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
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
