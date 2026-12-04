import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { OrderItem } from "@/features/order-items/types/orderItem";
import type {
  OrderItemSortDirection,
  OrderItemSortKey,
} from "@/features/order-items/types/orderItemForm";
import { formatMoney } from "@/utils/format";

interface OrderItemTableProps {
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectOrderItem: (orderItem: OrderItem) => void;
  onSortChange: (sortKey: OrderItemSortKey) => void;
  orderItems: OrderItem[];
  page: number;
  selectedOrderItemId: number | null;
  sortDirection: OrderItemSortDirection;
  sortKey: OrderItemSortKey;
  totalCount: number;
}

const sortableColumns = [
  sortableColumn<OrderItem, OrderItemSortKey>("id", "Id", (item) => item.id),
  sortableColumn<OrderItem, OrderItemSortKey>("orderNumber", "Zamowienie", (item) =>
    item.orderNumber
  ),
  sortableColumn<OrderItem, OrderItemSortKey>("courseCode", "Kod kursu", (item) =>
    item.courseCode
  ),
  sortableColumn<OrderItem, OrderItemSortKey>("courseTitle", "Kurs", (item) =>
    item.courseTitle
  ),
  sortableColumn<OrderItem, OrderItemSortKey>("courseTitle", "Semestr", (item) =>
    item.semesterName
  ),
  sortableColumn<OrderItem, OrderItemSortKey>("quantity", "Ilosc", (item) => item.quantity),
  sortableColumn<OrderItem, OrderItemSortKey>("lineTotal", "Wartosc", (item) =>
    formatMoney(item.lineTotal, "zl")
  ),
];

export default function OrderItemTable({
  isLoading,
  onPageChange,
  onSelectOrderItem,
  onSortChange,
  orderItems,
  page,
  selectedOrderItemId,
  sortDirection,
  sortKey,
  totalCount,
}: OrderItemTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(item) => item.id}
      isLoading={isLoading}
      items={orderItems}
      onSelectRow={onSelectOrderItem}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedOrderItemId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
