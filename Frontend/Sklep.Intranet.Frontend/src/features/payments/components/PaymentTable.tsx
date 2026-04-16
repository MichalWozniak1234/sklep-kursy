import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Payment } from "@/features/payments/types/payment";
import type {
  PaymentSortDirection,
  PaymentSortKey,
} from "@/features/payments/types/paymentForm";
import { formatMoney } from "@/utils/format";

interface PaymentTableProps {
  isLoading: boolean;
  onSelectPayment: (payment: Payment) => void;
  onSortChange: (sortKey: PaymentSortKey) => void;
  payments: Payment[];
  selectedPaymentId: number | null;
  sortDirection: PaymentSortDirection;
  sortKey: PaymentSortKey;
}

const sortableColumns = [
  sortableColumn<Payment, PaymentSortKey>("id", "Id", (payment) => payment.id),
  sortableColumn<Payment, PaymentSortKey>("orderNumber", "Zamówienie", (payment) =>
    payment.orderNumber
  ),
  sortableColumn<Payment, PaymentSortKey>("buyerFullName", "Kupujący", (payment) =>
    payment.buyerFullName
  ),
  sortableColumn<Payment, PaymentSortKey>("provider", "Provider", (payment) => payment.provider),
  sortableColumn<Payment, PaymentSortKey>("statusLabel", "Status", (payment) =>
    payment.statusLabel
  ),
  sortableColumn<Payment, PaymentSortKey>("amount", "Kwota", (payment) =>
    formatMoney(payment.amount, payment.currency)
  ),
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
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(payment) => payment.id}
      isLoading={isLoading}
      items={payments}
      onSelectRow={onSelectPayment}
      onSortChange={onSortChange}
      selectedRowId={selectedPaymentId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
