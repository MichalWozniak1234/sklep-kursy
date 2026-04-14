import type { Order } from "@/features/orders/types/order";
import type {
  OrderSortDirection,
  OrderSortKey,
} from "@/features/orders/types/orderForm";

interface OrderTableProps {
  isLoading: boolean;
  onSelectOrder: (order: Order) => void;
  onSortChange: (sortKey: OrderSortKey) => void;
  orders: Order[];
  selectedOrderId: number | null;
  sortDirection: OrderSortDirection;
  sortKey: OrderSortKey;
}

const sortableColumns: { key: OrderSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "orderNumber", label: "Numer" },
  { key: "buyerFullName", label: "Kupujacy" },
  { key: "statusLabel", label: "Status" },
  { key: "orderedAt", label: "Data" },
  { key: "totalAmount", label: "Kwota" },
];

export default function OrderTable({
  isLoading,
  onSelectOrder,
  onSortChange,
  orders,
  selectedOrderId,
  sortDirection,
  sortKey,
}: OrderTableProps) {
  if (isLoading) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          {sortableColumns.map((column) => (
            <th key={column.key}>
              <button className="sort-button" onClick={() => onSortChange(column.key)}>
                {column.label}
                {sortKey === column.key
                  ? ` ${sortDirection === "asc" ? "^" : "v"}`
                  : ""}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr
            key={order.id}
            className={selectedOrderId === order.id ? "selected-row" : ""}
            onClick={() => onSelectOrder(order)}
          >
            <td>{order.id}</td>
            <td>{order.orderNumber}</td>
            <td>{order.buyerFullName}</td>
            <td>{order.statusLabel}</td>
            <td>{new Date(order.orderedAt).toLocaleString()}</td>
            <td>
              {order.totalAmount.toFixed(2)} {order.currency}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
