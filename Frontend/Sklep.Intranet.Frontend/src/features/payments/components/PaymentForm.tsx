import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { OrderListItem } from "@/features/orders/types/order";
import type { Payment } from "@/features/payments/types/payment";
import { formatDateTime, formatMoney } from "@/utils/format";

interface PaymentFormProps {
  isIssuingInvoice: boolean;
  onDownloadInvoice: () => void;
  onIssueInvoice: () => void;
  selectedOrder: OrderListItem | null;
  selectedPayment: Payment | null;
}

export default function PaymentForm({
  isIssuingInvoice,
  onDownloadInvoice,
  onIssueInvoice,
  selectedOrder,
  selectedPayment,
}: PaymentFormProps) {
  if (!selectedPayment) {
    return <div className="empty-box">Wybierz płatność z listy.</div>;
  }

  const canDownloadInvoice = Boolean(selectedPayment.invoiceId || selectedPayment.invoiceNumber);
  const canIssueInvoice = selectedPayment.status === 1 && !canDownloadInvoice;

  return (
    <div className="details-form">
      <Input label="Zamówienie" readOnly value={selectedPayment.orderNumber} />
      <div className="form-grid-2">
        <Input label="Źródło" readOnly value={selectedPayment.sourceType} />
        <Input label="Okres rozliczeniowy" readOnly value={selectedPayment.billingPeriod || "-"} />
      </div>
      {selectedPayment.studentProfileId ? (
        <a className="btn btn-secondary" href="#students">
          Otwórz studenta (ID {selectedPayment.studentProfileId})
        </a>
      ) : null}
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
          readOnly
          suffix="PLN"
          value={formatMoney(selectedPayment.amount)}
        />
        <Input
          label="Data płatności"
          readOnly
          value={formatDateTime(selectedPayment.paidAt)}
        />
      </div>

      <Input
        label="Data utworzenia wpisu"
        readOnly
        value={formatDateTime(selectedPayment.createDatetimeAt)}
      />

      <div className="form-grid-2">
        <Input label="Numer faktury" readOnly value={selectedPayment.invoiceNumber || "-"} />
        <Input label="KSeF" readOnly value={selectedPayment.ksefStatusLabel || "Nie wysłano"} />
      </div>

      <div className="actions-row">
        <Button disabled={!canDownloadInvoice} onClick={onDownloadInvoice} variant="secondary">
          Pobierz fakturę PDF
        </Button>
        {canIssueInvoice ? (
          <Button disabled={isIssuingInvoice} onClick={onIssueInvoice}>
            {isIssuingInvoice ? "Wystawianie..." : "Wystaw fakturę"}
          </Button>
        ) : null}
      </div>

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
