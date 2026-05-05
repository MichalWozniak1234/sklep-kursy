import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import {
  getSemesterTypeLabel,
  type Semester,
} from "@/features/semesters/types/semester";
import type {
  SemesterSortDirection,
  SemesterSortKey,
} from "@/features/semesters/types/semesterForm";

interface SemesterTableProps {
  isLoading: boolean;
  onSelectSemester: (semester: Semester) => void;
  onSortChange: (sortKey: SemesterSortKey) => void;
  resetToFirstPageKey: number;
  selectedSemesterId: number | null;
  semesters: Semester[];
  sortDirection: SemesterSortDirection;
  sortKey: SemesterSortKey;
}

const tableColumns = [
  sortableColumn<Semester, SemesterSortKey>("id", "Id", (semester) => semester.id),
  sortableColumn<Semester, SemesterSortKey>("name", "Nazwa", (semester) => semester.name),
  sortableColumn<Semester, SemesterSortKey>("type", "Typ", (semester) =>
    getSemesterTypeLabel(semester.type)
  ),
  sortableColumn<Semester, SemesterSortKey>("academicYearStart", "Rok od", (semester) =>
    semester.academicYearStart
  ),
  sortableColumn<Semester, SemesterSortKey>("academicYearEnd", "Rok do", (semester) =>
    semester.academicYearEnd
  ),
  sortableColumn<Semester, SemesterSortKey>("startDate", "Start", (semester) =>
    semester.startDate.slice(0, 10)
  ),
  sortableColumn<Semester, SemesterSortKey>("endDate", "Koniec", (semester) =>
    semester.endDate.slice(0, 10)
  ),
];

export default function SemesterTable({
  isLoading,
  onSelectSemester,
  onSortChange,
  resetToFirstPageKey,
  selectedSemesterId,
  semesters,
  sortDirection,
  sortKey,
}: SemesterTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(semester) => semester.id}
      isLoading={isLoading}
      items={semesters}
      onSelectRow={onSelectSemester}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedSemesterId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
