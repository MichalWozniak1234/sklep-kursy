import type { Payment } from "@/features/payments/types/payment";
import type {
  PaymentSortDirection,
  PaymentSortKey,
} from "@/features/payments/types/paymentForm";

interface PaymentTableProps {
  isLoading: boolean;
  onSelectPayment: (payment: Payment) => void;
  onSortChange: (sortKey: PaymentSortKey) => void;
  payments: Payment[];
  selectedPaymentId: number | null;
  sortDirection: PaymentSortDirection;
  sortKey: PaymentSortKey;
}

const sortableColumns: { key: PaymentSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "orderNumber", label: "Zamowienie" },
  { key: "buyerFullName", label: "Kupujacy" },
  { key: "provider", label: "Provider" },
  { key: "statusLabel", label: "Status" },
  { key: "amount", label: "Kwota" },
];

export default function PaymentTable({
  isLoading,
  onSelectPayment,
  onSortChange,
  payments,
  selectedPaymentId,
  sortDirection,
  sortKey,
}: PaymentTableProps) {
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
        {payments.map((payment) => (
          <tr
            key={payment.id}
            className={selectedPaymentId === payment.id ? "selected-row" : ""}
            onClick={() => onSelectPayment(payment)}
          >
            <td>{payment.id}</td>
            <td>{payment.orderNumber}</td>
            <td>{payment.buyerFullName}</td>
            <td>{payment.provider}</td>
            <td>{payment.statusLabel}</td>
            <td>
              {payment.amount.toFixed(2)} {payment.currency}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
