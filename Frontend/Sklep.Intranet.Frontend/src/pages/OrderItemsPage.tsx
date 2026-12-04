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
      detailsTitle="Szczegoly pozycji"
      listTitle="Pozycje zamowien"
      filters={
        <OrderItemFilters
          searchText={orderItemPage.searchText}
          onSearchTextChange={orderItemPage.setSearchText}
          courseId={orderItemPage.courseFilter}
          onCourseIdChange={orderItemPage.setCourseFilter}
          onRefresh={() => void orderItemPage.loadOrderItems()}
        />
      }
      list={
        <OrderItemTable
          isLoading={orderItemPage.isLoading}
          onPageChange={orderItemPage.setPage}
          onSelectOrderItem={orderItemPage.onSelectOrderItem}
          onSortChange={orderItemPage.handleSortChange}
          orderItems={orderItemPage.filteredOrderItems}
          page={orderItemPage.page}
          selectedOrderItemId={orderItemPage.selectedOrderItemId}
          sortDirection={orderItemPage.sortDirection}
          sortKey={orderItemPage.sortKey}
          totalCount={orderItemPage.totalCount}
        />
      }
      details={
        <OrderItemForm
          selectedOrder={orderItemPage.selectedOrder}
          selectedOrderItem={orderItemPage.selectedOrderItem}
        />
      }
    />
  );
}
