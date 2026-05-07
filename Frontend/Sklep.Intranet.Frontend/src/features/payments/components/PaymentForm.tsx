import Input from "@/components/ui/Input";
import type { OrderListItem } from "@/features/orders/types/order";
import type { Payment } from "@/features/payments/types/payment";
import { formatDateTime, formatMoney } from "@/utils/format";

interface PaymentFormProps {
  selectedOrder: OrderListItem | null;
  selectedPayment: Payment | null;
}

export default function PaymentForm({
  selectedOrder,
  selectedPayment,
}: PaymentFormProps) {
  if (!selectedPayment) {
    return <div className="empty-box">Wybierz płatność z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input label="Zamówienie" readOnly value={selectedPayment.orderNumber} />
      <Input label="Kupujący" readOnly value={selectedPayment.buyerFullName} />
      <Input label="Email kupującego" readOnly value={selectedPayment.buyerEmail} />

      <div className="form-grid-2">
        <Input label="Provider" readOnly value={selectedPayment.provider} />
        <Input label="Status" readOnly value={selectedPayment.statusLabel} />
      </div>

      <div className="form-grid-2">
        <Input
          label="Id płatności providera"
          readOnly
          value={selectedPayment.providerPaymentId}
        />
        <Input
          label="Referencja transakcji"
          readOnly
          value={selectedPayment.transactionReference}
        />
      </div>

      <div className="form-grid-2">
        <Input
          label="Kwota"
          numeric
          readOnly
          value={formatMoney(selectedPayment.amount, selectedPayment.currency)}
        />
        <Input
          label="Data płatności"
          readOnly
          value={formatDateTime(selectedPayment.paidAt)}
        />
      </div>

      <Input
        label="Data utwórzenia wpisu"
        readOnly
        value={formatDateTime(selectedPayment.createDatetimeAt)}
      />

      {selectedOrder ? (
        <div className="summary-grid">
          <div className="summary-card">
            <span>Status zamówienia</span>
            <strong>{selectedOrder.statusLabel}</strong>
          </div>
          <div className="summary-card">
            <span>Kwota zamówienia</span>
            <strong>
              {formatMoney(selectedOrder.totalAmount, selectedOrder.currency)}
            </strong>
          </div>
          <div className="summary-card">
            <span>Liczba pozycji</span>
            <strong>{selectedOrder.itemCount}</strong>
          </div>
        </div>
      ) : null}
    </div>
  );
}
