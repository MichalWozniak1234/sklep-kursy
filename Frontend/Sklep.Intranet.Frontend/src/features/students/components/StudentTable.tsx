import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { StudentListItem } from "@/features/students/types/student";
import type { StudentSortKey } from "@/features/students/types/studentForm";
import type { SortDirection } from "@/hooks/useSortableList";

interface StudentTableProps {
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectStudent: (student: StudentListItem) => void;
  onSortChange: (sortKey: StudentSortKey) => void;
  page: number;
  selectedStudentId: number | null;
  sortDirection: SortDirection;
  sortKey: StudentSortKey;
  students: StudentListItem[];
  totalCount: number;
}

const columns = [
  sortableColumn<StudentListItem, StudentSortKey>("id", "Id", (student) => student.id),
  sortableColumn<StudentListItem, StudentSortKey>("studentNumber", "Album", (student) => student.studentNumber),
  sortableColumn<StudentListItem, StudentSortKey>("fullName", "Student", (student) => student.fullName),
  sortableColumn<StudentListItem, StudentSortKey>("email", "E-mail", (student) => student.email),
  sortableColumn<StudentListItem, StudentSortKey>("studyModeLabel", "Tryb", (student) => student.studyModeLabel),
  sortableColumn<StudentListItem, StudentSortKey>("statusLabel", "Status", (student) => student.statusLabel),
  sortableColumn<StudentListItem, StudentSortKey>("currentSemesterNumber", "Semestr", (student) => student.currentSemesterNumber),
];

export default function StudentTable({
  isLoading,
  onPageChange,
  onSelectStudent,
  onSortChange,
  page,
  selectedStudentId,
  sortDirection,
  sortKey,
  students,
  totalCount,
}: StudentTableProps) {
  return (
    <EntityTable
      columns={columns}
      getRowId={(student) => student.id}
      isLoading={isLoading}
      items={students}
      onSelectRow={onSelectStudent}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedStudentId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
