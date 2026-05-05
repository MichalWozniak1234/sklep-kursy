import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Buyer } from "@/features/buyers/types/buyer";
import type {
  BuyerSortDirection,
  BuyerSortKey,
} from "@/features/buyers/types/buyerForm";

interface BuyerTableProps {
  buyers: Buyer[];
  isLoading: boolean;
  onSelectBuyer: (buyer: Buyer) => void;
  onSortChange: (sortKey: BuyerSortKey) => void;
  resetToFirstPageKey: number;
  selectedBuyerId: number | null;
  sortDirection: BuyerSortDirection;
  sortKey: BuyerSortKey;
}

const sortableColumns = [
  sortableColumn<Buyer, BuyerSortKey>("id", "Id", (buyer) => buyer.id),
  sortableColumn<Buyer, BuyerSortKey>("fullName", "Kupujący", (buyer) => buyer.fullName),
  sortableColumn<Buyer, BuyerSortKey>("email", "E-mail", (buyer) => buyer.email),
  sortableColumn<Buyer, BuyerSortKey>("city", "Miasto", (buyer) => buyer.city || "-"),
  sortableColumn<Buyer, BuyerSortKey>("status", "Status", (buyer) => buyer.status),
  sortableColumn<Buyer, BuyerSortKey>("orderCount", "Zamówienia", (buyer) => buyer.orderCount),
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
