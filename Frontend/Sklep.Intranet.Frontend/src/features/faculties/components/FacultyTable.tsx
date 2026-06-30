import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Faculty } from "@/features/faculties/types/faculty";
import type {
  FacultySortDirection,
  FacultySortKey,
} from "@/features/faculties/types/facultyForm";

interface FacultyTableProps {
  faculties: Faculty[];
  isLoading: boolean;
  onSelectFaculty: (faculty: Faculty) => void;
  onSortChange: (sortKey: FacultySortKey) => void;
  resetToFirstPageKey: number;
  selectedFacultyId: number | null;
  sortDirection: FacultySortDirection;
  sortKey: FacultySortKey;
}

const tableColumns = [
  sortableColumn<Faculty, FacultySortKey>("id", "Id", (item) => item.id),
  sortableColumn<Faculty, FacultySortKey>("name", "Nazwa", (item) => item.name),
];

export default function FacultyTable({
  faculties,
  isLoading,
  onSelectFaculty,
  onSortChange,
  resetToFirstPageKey,
  selectedFacultyId,
  sortDirection,
  sortKey,
}: FacultyTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(faculty) => faculty.id}
      isLoading={isLoading}
      items={faculties}
      onSelectRow={onSelectFaculty}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedFacultyId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
