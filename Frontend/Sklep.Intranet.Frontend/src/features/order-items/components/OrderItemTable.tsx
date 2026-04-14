import type { OrderItem } from "@/features/order-items/types/orderItem";
import type {
  OrderItemSortDirection,
  OrderItemSortKey,
} from "@/features/order-items/types/orderItemForm";

interface OrderItemTableProps {
  isLoading: boolean;
  onSelectOrderItem: (orderItem: OrderItem) => void;
  onSortChange: (sortKey: OrderItemSortKey) => void;
  orderItems: OrderItem[];
  selectedOrderItemId: number | null;
  sortDirection: OrderItemSortDirection;
  sortKey: OrderItemSortKey;
}

const sortableColumns: { key: OrderItemSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "orderNumber", label: "Zamowienie" },
  { key: "courseCode", label: "Kod kursu" },
  { key: "courseTitle", label: "Kurs" },
  { key: "quantity", label: "Ilosc" },
  { key: "lineTotal", label: "Wartosc" },
];

export default function OrderItemTable({
  isLoading,
  onSelectOrderItem,
  onSortChange,
  orderItems,
  selectedOrderItemId,
  sortDirection,
  sortKey,
}: OrderItemTableProps) {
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
        {orderItems.map((item) => (
          <tr
            key={item.id}
            className={selectedOrderItemId === item.id ? "selected-row" : ""}
            onClick={() => onSelectOrderItem(item)}
          >
            <td>{item.id}</td>
            <td>{item.orderNumber}</td>
            <td>{item.courseCode}</td>
            <td>{item.courseTitle}</td>
            <td>{item.quantity}</td>
            <td>{item.lineTotal.toFixed(2)} zl</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
