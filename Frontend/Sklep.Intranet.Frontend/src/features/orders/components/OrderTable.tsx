import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Order } from "@/features/orders/types/order";
import type {
  OrderSortDirection,
  OrderSortKey,
} from "@/features/orders/types/orderForm";
import { formatDateTime, formatMoney } from "@/utils/format";

interface OrderTableProps {
  isLoading: boolean;
  onSelectOrder: (order: Order) => void;
  onSortChange: (sortKey: OrderSortKey) => void;
  orders: Order[];
  resetToFirstPageKey: number;
  selectedOrderId: number | null;
  sortDirection: OrderSortDirection;
  sortKey: OrderSortKey;
}

const sortableColumns = [
  sortableColumn<Order, OrderSortKey>("id", "Id", (order) => order.id),
  sortableColumn<Order, OrderSortKey>("orderNumber", "Numer", (order) => order.orderNumber),
  sortableColumn<Order, OrderSortKey>("buyerFullName", "Kupujący", (order) => order.buyerFullName),
  sortableColumn<Order, OrderSortKey>("statusLabel", "Status", (order) => order.statusLabel),
  sortableColumn<Order, OrderSortKey>("orderedAt", "Data", (order) =>
    formatDateTime(order.orderedAt)
  ),
  sortableColumn<Order, OrderSortKey>("totalAmount", "Kwota", (order) =>
    formatMoney(order.totalAmount, order.currency)
  ),
];

export default function OrderTable({
  isLoading,
  onSelectOrder,
  onSortChange,
  orders,
  resetToFirstPageKey,
  selectedOrderId,
  sortDirection,
  sortKey,
}: OrderTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(order) => order.id}
      isLoading={isLoading}
      items={orders}
      onSelectRow={onSelectOrder}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedOrderId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
