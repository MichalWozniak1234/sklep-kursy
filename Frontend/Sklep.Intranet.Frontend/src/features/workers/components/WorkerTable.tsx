import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { WorkerListItem } from "@/features/workers/types/worker";
import type { WorkerSortDirection, WorkerSortKey } from "@/features/workers/types/workerForm";

interface WorkerTableProps {
  isLoading: boolean;
  workers: WorkerListItem[];
  onSelectWorker: (worker: WorkerListItem) => void;
  onSortChange: (sortKey: WorkerSortKey) => void;
  resetToFirstPageKey: number;
  selectedWorkerId: number | null;
  sortDirection: WorkerSortDirection;
  sortKey: WorkerSortKey;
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
  sortableColumn<WorkerListItem, WorkerSortKey>("fullName", "Mail uczelniany", (worker) =>
    worker.institutionalEmail || "-"
  ),
  sortableColumn<WorkerListItem, WorkerSortKey>("fullName", "Konto portalu", (worker) =>
    worker.hasPortalAccount ? "Tak" : "Brak"
  ),
];

export default function WorkerTable({
  isLoading,
  workers,
  onSelectWorker,
  onSortChange,
  resetToFirstPageKey,
  selectedWorkerId,
  sortDirection,
  sortKey,
}: WorkerTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(worker) => worker.id}
      isLoading={isLoading}
      items={workers}
      onSelectRow={onSelectWorker}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedWorkerId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
