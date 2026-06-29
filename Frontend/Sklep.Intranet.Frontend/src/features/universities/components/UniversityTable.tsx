import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { University } from "@/features/universities/types/university";
import type {
  UniversitySortDirection,
  UniversitySortKey,
} from "@/features/universities/types/universityForm";

interface UniversityTableProps {
  universities: University[];
  isLoading: boolean;
  onSelectUniversity: (university: University) => void;
  onSortChange: (sortKey: UniversitySortKey) => void;
  resetToFirstPageKey: number;
  selectedUniversityId: number | null;
  sortDirection: UniversitySortDirection;
  sortKey: UniversitySortKey;
}

const tableColumns = [
  sortableColumn<University, UniversitySortKey>("id", "Id", (item) => item.id),
  sortableColumn<University, UniversitySortKey>("name", "Nazwa", (item) => item.name),
];

export default function UniversityTable({
  universities,
  isLoading,
  onSelectUniversity,
  onSortChange,
  resetToFirstPageKey,
  selectedUniversityId,
  sortDirection,
  sortKey,
}: UniversityTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(university) => university.id}
      isLoading={isLoading}
      items={universities}
      onSelectRow={onSelectUniversity}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedUniversityId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
