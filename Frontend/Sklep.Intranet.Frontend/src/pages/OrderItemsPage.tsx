import AdminPageLayout from "@/components/common/AdminPageLayout";
import OrderItemFilters from "@/features/order-items/components/OrderItemFilters";
import OrderItemForm from "@/features/order-items/components/OrderItemForm";
import OrderItemTable from "@/features/order-items/components/OrderItemTable";
import { useOrderItemsPage } from "@/features/order-items/hooks/useOrderItemsPage";

export default function OrderItemsPage() {
  const orderItemPage = useOrderItemsPage();

  return (
    <AdminPageLayout
      title="Panel pozycji zamowien"
      description="Przegladaj pozycje przypisane do zamowien. Edycja odbywa sie z poziomu panelu zamowien."
      errorMessage={orderItemPage.errorMessage}
      detailsTitle="Szczegoly pozycji"
      listTitle="Pozycje zamowien"
      filters={
        <OrderItemFilters
          searchText={orderItemPage.searchText}
          onSearchTextChange={orderItemPage.setSearchText}
          orderId={orderItemPage.orderFilter}
          onOrderIdChange={orderItemPage.setOrderFilter}
          courseId={orderItemPage.courseFilter}
          onCourseIdChange={orderItemPage.setCourseFilter}
          orders={orderItemPage.orders}
          courses={orderItemPage.courses}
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
          selectedCourse={orderItemPage.selectedCourse}
          selectedOrder={orderItemPage.selectedOrder}
          selectedOrderItem={orderItemPage.selectedOrderItem}
        />
      }
    />
  );
}
