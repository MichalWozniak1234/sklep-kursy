import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { FieldOfStudy } from "@/features/field-of-studies/types/fieldOfStudy";
import type {
  FieldOfStudySortDirection,
  FieldOfStudySortKey,
} from "@/features/field-of-studies/types/fieldOfStudyForm";

interface FieldOfStudyTableProps {
  fieldOfStudies: FieldOfStudy[];
  isLoading: boolean;
  onSelectFieldOfStudy: (fieldOfStudy: FieldOfStudy) => void;
  onSortChange: (sortKey: FieldOfStudySortKey) => void;
  resetToFirstPageKey: number;
  selectedFieldOfStudyId: number | null;
  sortDirection: FieldOfStudySortDirection;
  sortKey: FieldOfStudySortKey;
}

const tableColumns = [
  sortableColumn<FieldOfStudy, FieldOfStudySortKey>("id", "Id", (item) => item.id),
  sortableColumn<FieldOfStudy, FieldOfStudySortKey>("name", "Nazwa", (item) => item.name),
];

export default function FieldOfStudyTable({
  fieldOfStudies,
  isLoading,
  onSelectFieldOfStudy,
  onSortChange,
  resetToFirstPageKey,
  selectedFieldOfStudyId,
  sortDirection,
  sortKey,
}: FieldOfStudyTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(fieldOfStudy) => fieldOfStudy.id}
      isLoading={isLoading}
      items={fieldOfStudies}
      onSelectRow={onSelectFieldOfStudy}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedFieldOfStudyId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
