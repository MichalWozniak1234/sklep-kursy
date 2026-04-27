import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { LecturerTitle } from "@/features/lecturer-titles/types/lecturerTitle";
import type {
  LecturerTitleSortDirection,
  LecturerTitleSortKey,
} from "@/features/lecturer-titles/types/lecturerTitleForm";

interface LecturerTitleTableProps {
  isLoading: boolean;
  lecturerTitles: LecturerTitle[];
  onSelectLecturerTitle: (lecturerTitle: LecturerTitle) => void;
  onSortChange: (sortKey: LecturerTitleSortKey) => void;
  selectedLecturerTitleId: number | null;
  sortDirection: LecturerTitleSortDirection;
  sortKey: LecturerTitleSortKey;
}

const sortableColumns = [
  sortableColumn<LecturerTitle, LecturerTitleSortKey>("id", "Id", (lecturerTitle) => lecturerTitle.id),
  sortableColumn<LecturerTitle, LecturerTitleSortKey>("name", "Nazwa", (lecturerTitle) => lecturerTitle.name),
];

export default function LecturerTitleTable({
  isLoading,
  lecturerTitles,
  onSelectLecturerTitle,
  onSortChange,
  selectedLecturerTitleId,
  sortDirection,
  sortKey,
}: LecturerTitleTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(lecturerTitle) => lecturerTitle.id}
      isLoading={isLoading}
      items={lecturerTitles}
      onSelectRow={onSelectLecturerTitle}
      onSortChange={onSortChange}
      selectedRowId={selectedLecturerTitleId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
