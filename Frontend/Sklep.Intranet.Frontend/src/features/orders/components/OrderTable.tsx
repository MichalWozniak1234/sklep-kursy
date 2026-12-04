import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { OrderListItem } from "@/features/orders/types/order";
import type {
  OrderSortDirection,
  OrderSortKey,
} from "@/features/orders/types/orderForm";
import { formatDateTime, formatMoney } from "@/utils/format";

interface OrderTableProps {
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectOrder: (order: OrderListItem) => void;
  onSortChange: (sortKey: OrderSortKey) => void;
  orders: OrderListItem[];
  page: number;
  selectedOrderId: number | null;
  sortDirection: OrderSortDirection;
  sortKey: OrderSortKey;
  totalCount: number;
}

const sortableColumns = [
  sortableColumn<OrderListItem, OrderSortKey>("id", "Id", (order) => order.id),
  sortableColumn<OrderListItem, OrderSortKey>("orderNumber", "Numer", (order) => order.orderNumber),
  sortableColumn<OrderListItem, OrderSortKey>("buyerFullName", "Kupujacy", (order) => order.buyerFullName),
  sortableColumn<OrderListItem, OrderSortKey>("statusLabel", "Status", (order) => order.statusLabel),
  sortableColumn<OrderListItem, OrderSortKey>("orderedAt", "Data", (order) =>
    formatDateTime(order.orderedAt)
  ),
  sortableColumn<OrderListItem, OrderSortKey>("totalAmount", "Kwota", (order) =>
    formatMoney(order.totalAmount, order.currency)
  ),
];

export default function OrderTable({
  isLoading,
  onPageChange,
  onSelectOrder,
  onSortChange,
  orders,
  page,
  selectedOrderId,
  sortDirection,
  sortKey,
  totalCount,
}: OrderTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(order) => order.id}
      isLoading={isLoading}
      items={orders}
      onSelectRow={onSelectOrder}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedOrderId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
