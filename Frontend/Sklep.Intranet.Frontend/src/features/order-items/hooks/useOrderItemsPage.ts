import { useCallback, useEffect, useMemo, useState } from "react";
import { courseEditionApi } from "@/features/course-editions/api/courseEditionApi";
import type { CourseEdition } from "@/features/course-editions/types/courseEdition";
import { orderItemApi } from "@/features/order-items/api/orderItemApi";
import { toOrderItemDetailsFormState } from "@/features/order-items/mappers/orderItemMappers";
import type { OrderItem } from "@/features/order-items/types/orderItem";
import {
  emptyOrderItemDetailsFormState,
  initialOrderItemFiltersState,
  numericOrderItemSortKeys,
  type OrderItemDetailsFormState,
  type OrderItemSortKey,
} from "@/features/order-items/types/orderItemForm";
import { orderApi } from "@/features/orders/api/orderApi";
import type { Order } from "@/features/orders/types/order";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const orderItemSortComparators: Record<
  OrderItemSortKey,
  (left: OrderItem, right: OrderItem) => number
> = {
  id: (left, right) => left.id - right.id,
  orderNumber: (left, right) => left.orderNumber.localeCompare(right.orderNumber),
  courseCode: (left, right) => left.courseCode.localeCompare(right.courseCode),
  courseTitle: (left, right) => left.courseTitle.localeCompare(right.courseTitle),
  quantity: (left, right) => left.quantity - right.quantity,
  lineTotal: (left, right) => left.lineTotal - right.lineTotal,
};

export function useOrderItemsPage() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [courseEditions, setCourseEditions] = useState<CourseEdition[]>([]);
  const [searchText, setSearchText] = useState(
    initialOrderItemFiltersState.searchText
  );
  const [courseEditionFilter, setCourseEditionFilter] = useState(
    initialOrderItemFiltersState.courseEditionFilter
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { selectEntity, selectedId, syncSelection } = useSelectedEntity<
    OrderItem,
    OrderItemDetailsFormState,
    number
  >({
    emptyFormState: emptyOrderItemDetailsFormState,
    getId: (orderItem) => orderItem.id,
    toFormState: toOrderItemDetailsFormState,
  });

  const filterOrderItem = useCallback(
    (item: OrderItem) => {
      const haystack = [item.orderNumber, item.courseCode, item.courseTitle]
        .join(" ")
        .toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesCourseEdition =
        !courseEditionFilter || item.courseEditionId === Number(courseEditionFilter);

      return matchesText && matchesCourseEdition;
    },
    [courseEditionFilter, searchText]
  );

  const {
    items: filteredOrderItems,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<OrderItem, OrderItemSortKey>({
    compareMap: orderItemSortComparators,
    filterItem: filterOrderItem,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: orderItems,
    numericKeys: numericOrderItemSortKeys,
  });

  const loadOrderItems = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await orderItemApi.getAllOrderItems();
      setOrderItems(data);
      syncSelection(data);
    } catch (error) {
      console.error("Error while loading order items:", error);
      setErrorMessage("Nie udalo sie pobrac pozycji zamowien z API.");
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    const [ordersResult, courseEditionsResult] = await Promise.allSettled([
      orderApi.getAllOrders(),
      courseEditionApi.getAllCourseEditions(),
    ]);

    if (ordersResult.status === "fulfilled") {
      setOrders(ordersResult.value);
    } else {
      console.error("Error while loading orders:", ordersResult.reason);
      setErrorMessage("Nie udalo sie pobrac zamowien z API.");
    }

    if (courseEditionsResult.status === "fulfilled") {
      setCourseEditions(courseEditionsResult.value);
    } else {
      console.error("Error while loading course editions:", courseEditionsResult.reason);
      setErrorMessage("Nie udalo sie pobrac wydan kursow z API.");
    }
  }, []);

  useEffect(() => {
    void loadOrderItems();
    void loadReferenceData();
  }, [loadOrderItems, loadReferenceData]);

  const selectedOrderItem = useMemo(
    () => orderItems.find((item) => item.id === selectedId) ?? null,
    [orderItems, selectedId]
  );

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderItem?.orderId) ?? null,
    [orders, selectedOrderItem?.orderId]
  );

  const selectedCourseEdition = useMemo(
    () =>
      courseEditions.find(
        (courseEdition) => courseEdition.id === selectedOrderItem?.courseEditionId
      ) ?? null,
    [courseEditions, selectedOrderItem?.courseEditionId]
  );

  return {
    courseEditionFilter,
    courseEditions,
    errorMessage,
    filteredOrderItems,
    handleSortChange,
    isLoading,
    loadOrderItems,
    onSelectOrderItem: selectEntity,
    orders,
    searchText,
    selectedCourseEdition,
    selectedOrder,
    selectedOrderItem,
    selectedOrderItemId: selectedId,
    setCourseEditionFilter,
    setSearchText,
    sortDirection,
    sortKey,
  };
}
