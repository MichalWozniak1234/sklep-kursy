import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { DeliveryMode } from "@/features/delivery-modes/types/deliveryMode";
import type {
  DeliveryModeSortDirection,
  DeliveryModeSortKey,
} from "@/features/delivery-modes/types/deliveryModeForm";

interface DeliveryModeTableProps {
  deliveryModes: DeliveryMode[];
  isLoading: boolean;
  onSelectDeliveryMode: (deliveryMode: DeliveryMode) => void;
  onSortChange: (sortKey: DeliveryModeSortKey) => void;
  resetToFirstPageKey: number;
  selectedDeliveryModeId: number | null;
  sortDirection: DeliveryModeSortDirection;
  sortKey: DeliveryModeSortKey;
}

const tableColumns = [
  sortableColumn<DeliveryMode, DeliveryModeSortKey>("id", "Id", (item) => item.id),
  sortableColumn<DeliveryMode, DeliveryModeSortKey>("name", "Nazwa", (item) => item.name),
];

export default function DeliveryModeTable({
  deliveryModes,
  isLoading,
  onSelectDeliveryMode,
  onSortChange,
  resetToFirstPageKey,
  selectedDeliveryModeId,
  sortDirection,
  sortKey,
}: DeliveryModeTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(deliveryMode) => deliveryMode.id}
      isLoading={isLoading}
      items={deliveryModes}
      onSelectRow={onSelectDeliveryMode}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedDeliveryModeId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
