import AdminPageLayout from "@/components/common/AdminPageLayout";
import PaymentFilters from "@/features/payments/components/PaymentFilters";
import PaymentForm from "@/features/payments/components/PaymentForm";
import PaymentTable from "@/features/payments/components/PaymentTable";
import { usePaymentsPage } from "@/features/payments/hooks/usePaymentsPage";
import { formatMoney } from "@/utils/format";
import { DiscountRequestsQueue } from "@/features/student-billing/components/BillingAdminSections";

export default function PaymentsPage() {
  const paymentPage = usePaymentsPage();

  return (<>
    <AdminPageLayout
      errorMessage={paymentPage.errorMessage}
      detailsTitle="Szczegóły wpłaty"
      listTitle="Rejestr wpłat"
      filters={
        <PaymentFilters
          searchText={paymentPage.searchText}
          onSearchTextChange={paymentPage.setSearchText}
          status={paymentPage.statusFilter}
          onStatusChange={paymentPage.setStatusFilter}
          buyerId={paymentPage.buyerFilter}
          onBuyerIdChange={paymentPage.setBuyerFilter}
          buyers={paymentPage.buyers}
          paidFrom={paymentPage.paidFrom}
          paidTo={paymentPage.paidTo}
          onPaidFromChange={paymentPage.setPaidFrom}
          onPaidToChange={paymentPage.setPaidTo}
          onExportCsv={paymentPage.handleExportCsv}
          onRefresh={() => void paymentPage.loadPayments()}
        />
      }
      list={
        <>
          <PaymentTable
            isLoading={paymentPage.isLoading}
            onSelectPayment={paymentPage.onSelectPayment}
            onSortChange={paymentPage.handleSortChange}
            payments={paymentPage.filteredPayments}
            selectedPaymentId={paymentPage.selectedPaymentId}
            sortDirection={paymentPage.sortDirection}
            sortKey={paymentPage.sortKey}
          />
          <div className="payment-register-summary">
            Suma opłaconych (po filtrach):{" "}
            <strong>{formatMoney(paymentPage.succeededAmount, "PLN")}</strong>
          </div>
        </>
      }
      details={
        <PaymentForm
          isIssuingInvoice={paymentPage.isIssuingInvoice}
          onDownloadInvoice={() => void paymentPage.handleDownloadInvoice()}
          onIssueInvoice={() => void paymentPage.handleIssueInvoice()}
          selectedOrder={paymentPage.selectedOrder}
          selectedPayment={paymentPage.selectedPayment}
        />
      }
    />
    <DiscountRequestsQueue />
  </>);
}
