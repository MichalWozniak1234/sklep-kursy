import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type {
  CourseSortDirection,
  CourseSortKey,
} from "@/features/courses/types/courseForm";
import type { Course } from "@/features/courses/types/course";

interface CourseTableProps {
  courses: Course[];
  isLoading: boolean;
  onSelectCourse: (course: Course) => void;
  onSortChange: (sortKey: CourseSortKey) => void;
  selectedCourseId: number | null;
  sortDirection: CourseSortDirection;
  sortKey: CourseSortKey;
}

const tableColumns = [
  sortableColumn<Course, CourseSortKey>("id", "Id", (course) => course.id),
  sortableColumn<Course, CourseSortKey>("code", "Kod", (course) => course.code),
  sortableColumn<Course, CourseSortKey>("title", "Nazwa", (course) => course.title),
  sortableColumn<Course, CourseSortKey>("categoryName", "Kategoria", (course) =>
    course.categoryName || "-"
  ),
  sortableColumn<Course, CourseSortKey>("isPromoted", "Promowany", (course) =>
    course.isPromoted ? "Tak" : "Nie"
  ),
  sortableColumn<Course, CourseSortKey>("editionCount", "Wydania", (course) =>
    course.editionCount
  ),
  sortableColumn<Course, CourseSortKey>("activeEditionCount", "Aktywne", (course) =>
    course.activeEditionCount
  ),
];

export default function CourseTable({
  courses,
  isLoading,
  onSelectCourse,
  onSortChange,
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
      selectedRowId={selectedCourseId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
