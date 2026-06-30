import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { BuyerListItem } from "@/features/buyers/types/buyer";
import type {
  BuyerSortDirection,
  BuyerSortKey,
} from "@/features/buyers/types/buyerForm";

interface BuyerTableProps {
  buyers: BuyerListItem[];
  isLoading: boolean;
  onSelectBuyer: (buyer: BuyerListItem) => void;
  onSortChange: (sortKey: BuyerSortKey) => void;
  resetToFirstPageKey: number;
  selectedBuyerId: number | null;
  sortDirection: BuyerSortDirection;
  sortKey: BuyerSortKey;
}

const sortableColumns = [
  sortableColumn<BuyerListItem, BuyerSortKey>("id", "Id", (buyer) => buyer.id),
  sortableColumn<BuyerListItem, BuyerSortKey>("fullName", "Kupujacy", (buyer) => buyer.fullName),
  sortableColumn<BuyerListItem, BuyerSortKey>("email", "E-mail", (buyer) => buyer.email),
  sortableColumn<BuyerListItem, BuyerSortKey>("city", "Miasto", (buyer) => buyer.city || "-"),
  sortableColumn<BuyerListItem, BuyerSortKey>("status", "Status", (buyer) => buyer.status),
  sortableColumn<BuyerListItem, BuyerSortKey>("orderCount", "Zamowienia", (buyer) => buyer.orderCount),
];

export default function BuyerTable({
  buyers,
  isLoading,
  onSelectBuyer,
  onSortChange,
  resetToFirstPageKey,
  selectedBuyerId,
  sortDirection,
  sortKey,
}: BuyerTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(buyer) => buyer.id}
      isLoading={isLoading}
      items={buyers}
      onSelectRow={onSelectBuyer}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedBuyerId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
