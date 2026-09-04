import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { PaymentListItem } from "@/features/payments/types/payment";
import type {
  PaymentSortDirection,
  PaymentSortKey,
} from "@/features/payments/types/paymentForm";
import { formatDateTime, formatMoney } from "@/utils/format";

interface PaymentTableProps {
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectPayment: (payment: PaymentListItem) => void;
  onSortChange: (sortKey: PaymentSortKey) => void;
  page: number;
  payments: PaymentListItem[];
  selectedPaymentId: number | null;
  sortDirection: PaymentSortDirection;
  sortKey: PaymentSortKey;
  totalCount: number;
}

const sortableColumns = [
  sortableColumn<PaymentListItem, PaymentSortKey>("id", "Id", (payment) => payment.id),
  sortableColumn<PaymentListItem, PaymentSortKey>("orderNumber", "Zamówienie", (payment) =>
    payment.orderNumber || "-"
  ),
  sortableColumn<PaymentListItem, PaymentSortKey>("sourceType", "Źródło", (payment) => payment.sourceType),
  sortableColumn<PaymentListItem, PaymentSortKey>("billingPeriod", "Okres", (payment) =>
    payment.billingPeriod || "-"
  ),
  sortableColumn<PaymentListItem, PaymentSortKey>("buyerFullName", "Kupujący", (payment) =>
    payment.buyerFullName
  ),
  sortableColumn<PaymentListItem, PaymentSortKey>("paidAt", "Data wpłaty", (payment) =>
    formatDateTime(payment.paidAt)
  ),
  sortableColumn<PaymentListItem, PaymentSortKey>("invoiceNumber", "Faktura", (payment) =>
    payment.invoiceNumber || "-"
  ),
  sortableColumn<PaymentListItem, PaymentSortKey>("provider", "Provider", (payment) => payment.provider),
  sortableColumn<PaymentListItem, PaymentSortKey>("statusLabel", "Status", (payment) =>
    payment.statusLabel
  ),
  sortableColumn<PaymentListItem, PaymentSortKey>("amount", "Kwota", (payment) =>
    formatMoney(payment.amount, payment.currency)
  ),
];

export default function PaymentTable({
  isLoading,
  onPageChange,
  onSelectPayment,
  onSortChange,
  page,
  payments,
  selectedPaymentId,
  sortDirection,
  sortKey,
  totalCount,
}: PaymentTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(payment) => payment.id}
      isLoading={isLoading}
      items={payments}
      onSelectRow={onSelectPayment}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedPaymentId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
