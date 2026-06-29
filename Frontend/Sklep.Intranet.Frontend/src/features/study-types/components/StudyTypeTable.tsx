import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { StudyType } from "@/features/study-types/types/studyType";
import type {
  StudyTypeSortDirection,
  StudyTypeSortKey,
} from "@/features/study-types/types/studyTypeForm";

interface StudyTypeTableProps {
  studyTypes: StudyType[];
  isLoading: boolean;
  onSelectStudyType: (studyType: StudyType) => void;
  onSortChange: (sortKey: StudyTypeSortKey) => void;
  resetToFirstPageKey: number;
  selectedStudyTypeId: number | null;
  sortDirection: StudyTypeSortDirection;
  sortKey: StudyTypeSortKey;
}

const tableColumns = [
  sortableColumn<StudyType, StudyTypeSortKey>("id", "Id", (item) => item.id),
  sortableColumn<StudyType, StudyTypeSortKey>("name", "Nazwa", (item) => item.name),
];

export default function StudyTypeTable({
  studyTypes,
  isLoading,
  onSelectStudyType,
  onSortChange,
  resetToFirstPageKey,
  selectedStudyTypeId,
  sortDirection,
  sortKey,
}: StudyTypeTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(studyType) => studyType.id}
      isLoading={isLoading}
      items={studyTypes}
      onSelectRow={onSelectStudyType}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedStudyTypeId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
