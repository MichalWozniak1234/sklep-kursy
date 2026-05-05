import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Course } from "@/features/courses/types/course";
import type {
  CourseSortDirection,
  CourseSortKey,
} from "@/features/courses/types/courseForm";
import { formatMoney } from "@/utils/format";

interface CourseTableProps {
  courses: Course[];
  isLoading: boolean;
  onSelectCourse: (course: Course) => void;
  onSortChange: (sortKey: CourseSortKey) => void;
  resetToFirstPageKey: number;
  selectedCourseId: number | null;
  sortDirection: CourseSortDirection;
  sortKey: CourseSortKey;
}

const tableColumns = [
  sortableColumn<Course, CourseSortKey>("id", "Id", (course) => course.id),
  sortableColumn<Course, CourseSortKey>("code", "Kod", (course) => course.code),
  sortableColumn<Course, CourseSortKey>("subjectTitle", "Przedmiot", (course) =>
    `${course.subjectCode} - ${course.subjectTitle}`
  ),
  sortableColumn<Course, CourseSortKey>("semesterName", "Semestr", (course) => course.semesterName),
  sortableColumn<Course, CourseSortKey>("mainLecturerFullName", "Opiekun", (course) =>
    course.mainLecturerFullName || "-"
  ),
  sortableColumn<Course, CourseSortKey>("statusLabel", "Status", (course) => course.statusLabel),
  sortableColumn<Course, CourseSortKey>("isPromoted", "Promowany", (course) =>
    course.isPromoted ? "Tak" : "Nie"
  ),
  sortableColumn<Course, CourseSortKey>("price", "Cena", (course) =>
    formatMoney(course.price, "PLN")
  ),
  sortableColumn<Course, CourseSortKey>("isActive", "Aktywny", (course) =>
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
