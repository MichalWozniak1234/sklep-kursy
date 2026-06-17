import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { JobPosition } from "@/features/job-positions/types/jobPosition";
import type {
  JobPositionSortDirection,
  JobPositionSortKey,
} from "@/features/job-positions/types/jobPositionForm";

interface JobPositionTableProps {
  isLoading: boolean;
  jobPositions: JobPosition[];
  onSelectJobPosition: (jobPosition: JobPosition) => void;
  onSortChange: (sortKey: JobPositionSortKey) => void;
  resetToFirstPageKey: number;
  selectedJobPositionId: number | null;
  sortDirection: JobPositionSortDirection;
  sortKey: JobPositionSortKey;
}

const sortableColumns = [
  sortableColumn<JobPosition, JobPositionSortKey>("id", "Id", (item) => item.id),
  sortableColumn<JobPosition, JobPositionSortKey>("name", "Nazwa", (item) => item.name),
  sortableColumn<JobPosition, JobPositionSortKey>("code", "Kod", (item) => item.code || "-"),
];

export default function JobPositionTable({
  isLoading,
  jobPositions,
  onSelectJobPosition,
  onSortChange,
  resetToFirstPageKey,
  selectedJobPositionId,
  sortDirection,
  sortKey,
}: JobPositionTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(item) => item.id}
      isLoading={isLoading}
      items={jobPositions}
      onSelectRow={onSelectJobPosition}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedJobPositionId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
