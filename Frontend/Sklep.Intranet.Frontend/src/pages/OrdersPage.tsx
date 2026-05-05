import AdminPageLayout from "@/components/common/AdminPageLayout";
import OrderFilters from "@/features/orders/components/OrderFilters";
import OrderForm from "@/features/orders/components/OrderForm";
import OrderTable from "@/features/orders/components/OrderTable";
import { useOrdersPage } from "@/features/orders/hooks/useOrdersPage";

export default function OrdersPage() {
  const orderPage = useOrdersPage();

  return (
    <AdminPageLayout
      errorMessage={orderPage.errorMessage}
      successMessage={orderPage.successMessage}
      detailsTitle={orderPage.formState.id === null ? "Nowe zamowienie" : "Edycja zamowienia"}
      listTitle="Zamowienia"
      filters={
        <OrderFilters
          searchText={orderPage.searchText}
          isCreateDisabled={orderPage.isSaving || orderPage.isUpdatingStatus}
          onCreate={orderPage.handleCreate}
          onSearchTextChange={orderPage.setSearchText}
          status={orderPage.statusFilter}
          onStatusChange={orderPage.setStatusFilter}
          buyerId={orderPage.buyerFilter}
          onBuyerIdChange={orderPage.setBuyerFilter}
          buyers={orderPage.buyers}
          onRefresh={() => void orderPage.loadOrders()}
        />
      }
      list={
        <OrderTable
          isLoading={orderPage.isLoading}
          onSelectOrder={orderPage.handleSelectOrder}
          onSortChange={orderPage.handleSortChange}
          orders={orderPage.filteredOrders}
          resetToFirstPageKey={orderPage.tableResetToFirstPageKey}
          selectedOrderId={orderPage.selectedOrderId}
          sortDirection={orderPage.sortDirection}
          sortKey={orderPage.sortKey}
        />
      }
      details={
        <OrderForm
          alreadyPurchasedCourseIds={orderPage.alreadyPurchasedCourseIds}
          buyers={orderPage.buyers}
          canEnableEditMode={orderPage.canEnableEditMode}
          courses={orderPage.courses}
          formState={orderPage.formState}
          hasLockedEnrollments={orderPage.hasLockedEnrollments}
          hasPayments={orderPage.hasPayments}
          isCreating={orderPage.isCreating}
          isEditModeEnabled={orderPage.isEditModeEnabled}
          isReadOnly={orderPage.isReadOnly}
          isSaving={orderPage.isSaving}
          isUpdatingStatus={orderPage.isUpdatingStatus}
          onAddItem={orderPage.handleAddItem}
          onCancel={orderPage.handleCancel}
          onDelete={() => void orderPage.handleDelete()}
          onEnableEditMode={orderPage.handleEnableEditMode}
          onRemoveItem={orderPage.handleRemoveItem}
          onSave={() => void orderPage.handleSave()}
          onUpdateField={orderPage.updateField}
          onUpdateItemField={orderPage.updateItemField}
          onUpdateStatus={() => void orderPage.handleUpdateStatus()}
          selectedOrder={orderPage.selectedOrder}
          validationErrors={orderPage.validationErrors}
        />
      }
    />
  );
}
