import AdminPageLayout from "@/components/common/AdminPageLayout";
import PaymentFilters from "@/features/payments/components/PaymentFilters";
import PaymentForm from "@/features/payments/components/PaymentForm";
import PaymentTable from "@/features/payments/components/PaymentTable";
import { usePaymentsPage } from "@/features/payments/hooks/usePaymentsPage";

export default function PaymentsPage() {
  const paymentPage = usePaymentsPage();

  return (
    <AdminPageLayout
      errorMessage={paymentPage.errorMessage}
      detailsTitle="Szczegoly platnosci"
      listTitle="Platnosci"
      filters={
        <PaymentFilters
          searchText={paymentPage.searchText}
          onSearchTextChange={paymentPage.setSearchText}
          status={paymentPage.statusFilter}
          onStatusChange={paymentPage.setStatusFilter}
          buyerId={paymentPage.buyerFilter}
          onBuyerIdChange={paymentPage.setBuyerFilter}
          buyers={paymentPage.buyers}
          onRefresh={() => void paymentPage.loadPayments()}
        />
      }
      list={
        <PaymentTable
          isLoading={paymentPage.isLoading}
          onSelectPayment={paymentPage.onSelectPayment}
          onSortChange={paymentPage.handleSortChange}
          payments={paymentPage.filteredPayments}
          selectedPaymentId={paymentPage.selectedPaymentId}
          sortDirection={paymentPage.sortDirection}
          sortKey={paymentPage.sortKey}
        />
      }
      details={
        <PaymentForm
          selectedOrder={paymentPage.selectedOrder}
          selectedPayment={paymentPage.selectedPayment}
        />
      }
    />
  );
}
