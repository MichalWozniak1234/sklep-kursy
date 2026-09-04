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
  onPageChange: (page: number) => void;
  onSelectBuyer: (buyer: BuyerListItem) => void;
  onSortChange: (sortKey: BuyerSortKey) => void;
  page: number;
  selectedBuyerId: number | null;
  sortDirection: BuyerSortDirection;
  sortKey: BuyerSortKey;
  totalCount: number;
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
  onPageChange,
  onSelectBuyer,
  onSortChange,
  page,
  selectedBuyerId,
  sortDirection,
  sortKey,
  totalCount,
}: BuyerTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(buyer) => buyer.id}
      isLoading={isLoading}
      items={buyers}
      onSelectRow={onSelectBuyer}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedBuyerId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
