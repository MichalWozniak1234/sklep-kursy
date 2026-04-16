import AdminPageLayout from "@/components/common/AdminPageLayout";
import OrderItemFilters from "@/features/order-items/components/OrderItemFilters";
import OrderItemForm from "@/features/order-items/components/OrderItemForm";
import OrderItemTable from "@/features/order-items/components/OrderItemTable";
import { useOrderItemsPage } from "@/features/order-items/hooks/useOrderItemsPage";

export default function OrderItemsPage() {
  const orderItemPage = useOrderItemsPage();

  return (
    <AdminPageLayout
      errorMessage={orderItemPage.errorMessage}
      detailsTitle="Szczegóły pozycji"
      listTitle="Pozycje zamówień"
      filters={
        <OrderItemFilters
          searchText={orderItemPage.searchText}
          onSearchTextChange={orderItemPage.setSearchText}
          courseEditionId={orderItemPage.courseEditionFilter}
          onCourseEditionIdChange={orderItemPage.setCourseEditionFilter}
          courseEditions={orderItemPage.courseEditions}
          onRefresh={() => void orderItemPage.loadOrderItems()}
        />
      }
      list={
        <OrderItemTable
          isLoading={orderItemPage.isLoading}
          onSelectOrderItem={orderItemPage.onSelectOrderItem}
          onSortChange={orderItemPage.handleSortChange}
          orderItems={orderItemPage.filteredOrderItems}
          selectedOrderItemId={orderItemPage.selectedOrderItemId}
          sortDirection={orderItemPage.sortDirection}
          sortKey={orderItemPage.sortKey}
        />
      }
      details={
        <OrderItemForm
          selectedCourseEdition={orderItemPage.selectedCourseEdition}
          selectedOrder={orderItemPage.selectedOrder}
          selectedOrderItem={orderItemPage.selectedOrderItem}
        />
      }
    />
  );
}
