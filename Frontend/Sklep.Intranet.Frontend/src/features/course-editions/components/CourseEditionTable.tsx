import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { CourseEdition } from "@/features/course-editions/types/courseEdition";
import type {
  CourseEditionSortDirection,
  CourseEditionSortKey,
} from "@/features/course-editions/types/courseEditionForm";
import { formatDate, formatMoney } from "@/utils/format";

interface CourseEditionTableProps {
  courseEditions: CourseEdition[];
  isLoading: boolean;
  onSelectCourseEdition: (courseEdition: CourseEdition) => void;
  onSortChange: (sortKey: CourseEditionSortKey) => void;
  selectedCourseEditionId: number | null;
  sortDirection: CourseEditionSortDirection;
  sortKey: CourseEditionSortKey;
}

const tableColumns = [
  sortableColumn<CourseEdition, CourseEditionSortKey>("id", "Id", (courseEdition) =>
    courseEdition.id
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>(
    "editionCode",
    "Kod wydania",
    (courseEdition) => courseEdition.editionCode
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>(
    "courseTitle",
    "Kurs",
    (courseEdition) => `${courseEdition.courseCode} - ${courseEdition.courseTitle}`
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>(
    "semesterName",
    "Semestr",
    (courseEdition) => courseEdition.semesterName
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>(
    "statusLabel",
    "Status",
    (courseEdition) => courseEdition.statusLabel
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>("isActive", "Aktywne", (courseEdition) =>
    courseEdition.isActive ? "Tak" : "Nie"
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>(
    "price",
    "Cena",
    (courseEdition) => formatMoney(courseEdition.price, "zl")
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>(
    "startDate",
    "Start",
    (courseEdition) => formatDate(courseEdition.startDate)
  ),
  sortableColumn<CourseEdition, CourseEditionSortKey>(
    "mainLecturerFullName",
    "Glowny prowadzacy",
    (courseEdition) => courseEdition.mainLecturerFullName || "-"
  ),
];

export default function CourseEditionTable({
  courseEditions,
  isLoading,
  onSelectCourseEdition,
  onSortChange,
  selectedCourseEditionId,
  sortDirection,
  sortKey,
}: CourseEditionTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(courseEdition) => courseEdition.id}
      isLoading={isLoading}
      items={courseEditions}
      onSelectRow={onSelectCourseEdition}
      onSortChange={onSortChange}
      selectedRowId={selectedCourseEditionId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
