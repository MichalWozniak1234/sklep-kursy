import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { WorkerListItem } from "@/features/workers/types/worker";
import type { WorkerSortKey } from "@/features/workers/types/workerForm";
import type { SortDirection } from "@/hooks/useSortableList";

interface WorkerTableProps {
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectWorker: (worker: WorkerListItem) => void;
  onSortChange: (sortKey: WorkerSortKey) => void;
  page: number;
  selectedWorkerId: number | null;
  sortDirection: SortDirection;
  sortKey: WorkerSortKey;
  totalCount: number;
  workers: WorkerListItem[];
}

const sortableColumns = [
  sortableColumn<WorkerListItem, WorkerSortKey>("id", "Id", (worker) => worker.id),
  sortableColumn<WorkerListItem, WorkerSortKey>("firstName", "Imie", (worker) => worker.firstName),
  sortableColumn<WorkerListItem, WorkerSortKey>("lastName", "Nazwisko", (worker) => worker.lastName),
  sortableColumn<WorkerListItem, WorkerSortKey>("departmentName", "Dzial", (worker) =>
    worker.departmentName || "-"
  ),
  sortableColumn<WorkerListItem, WorkerSortKey>("jobPositionName", "Funkcja", (worker) =>
    worker.jobPositionName || "-"
  ),
  sortableColumn<WorkerListItem, WorkerSortKey>("contactEmail", "Mail kontaktowy", (worker) =>
    worker.contactEmail || "-"
  ),
  sortableColumn<WorkerListItem, WorkerSortKey>("institutionalEmail", "Mail uczelniany", (worker) =>
    worker.institutionalEmail || "-"
  ),
  sortableColumn<WorkerListItem, WorkerSortKey>("hasPortalAccount", "Konto portalu", (worker) =>
    worker.hasPortalAccount ? "Tak" : "Brak"
  ),
];

export default function WorkerTable({
  isLoading,
  onPageChange,
  onSelectWorker,
  onSortChange,
  page,
  selectedWorkerId,
  sortDirection,
  sortKey,
  totalCount,
  workers,
}: WorkerTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(worker) => worker.id}
      isLoading={isLoading}
      items={workers}
      onSelectRow={onSelectWorker}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedWorkerId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
