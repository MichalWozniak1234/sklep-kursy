import Input from "@/components/ui/Input";
import type { Order } from "@/features/orders/types/order";
import type { Payment } from "@/features/payments/types/payment";
import { formatDateTime, formatMoney } from "@/utils/format";

interface PaymentFormProps {
  selectedOrder: Order | null;
  selectedPayment: Payment | null;
}

export default function PaymentForm({
  selectedOrder,
  selectedPayment,
}: PaymentFormProps) {
  if (!selectedPayment) {
    return <div className="empty-box">Wybierz platnosc z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input label="Zamowienie" readOnly value={selectedPayment.orderNumber} />
      <Input label="Kupujacy" readOnly value={selectedPayment.buyerFullName} />
      <Input label="Email kupujacego" readOnly value={selectedPayment.buyerEmail} />

      <div className="form-grid-2">
        <Input label="Provider" readOnly value={selectedPayment.provider} />
        <Input label="Status" readOnly value={selectedPayment.statusLabel} />
      </div>

      <div className="form-grid-2">
        <Input
          label="Id platnosci providera"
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
          readOnly
          value={formatMoney(selectedPayment.amount, selectedPayment.currency)}
        />
        <Input
          label="Data platnosci"
          readOnly
          value={formatDateTime(selectedPayment.paidAt)}
        />
      </div>

      <Input
        label="Data utworzenia wpisu"
        readOnly
        value={formatDateTime(selectedPayment.createDatetimeAt)}
      />

      {selectedOrder ? (
        <div className="summary-grid">
          <div className="summary-card">
            <span>Status zamowienia</span>
            <strong>{selectedOrder.statusLabel}</strong>
          </div>
          <div className="summary-card">
            <span>Kwota zamowienia</span>
            <strong>
              {formatMoney(selectedOrder.totalAmount, selectedOrder.currency)}
            </strong>
          </div>
          <div className="summary-card">
            <span>Liczba pozycji</span>
            <strong>{selectedOrder.items.length}</strong>
          </div>
        </div>
      ) : null}
    </div>
  );
}
