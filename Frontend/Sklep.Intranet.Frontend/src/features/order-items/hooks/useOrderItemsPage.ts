import { useCallback, useEffect, useMemo, useState } from "react";
import { courseApi } from "@/features/courses/api/courseApi";
import type { Course } from "@/features/courses/types/course";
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
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchText, setSearchText] = useState(
    initialOrderItemFiltersState.searchText
  );
  const [orderFilter, setOrderFilter] = useState(
    initialOrderItemFiltersState.orderFilter
  );
  const [courseFilter, setCourseFilter] = useState(
    initialOrderItemFiltersState.courseFilter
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
      const matchesOrder = !orderFilter || item.orderId === Number(orderFilter);
      const matchesCourse = !courseFilter || item.courseId === Number(courseFilter);

      return matchesText && matchesOrder && matchesCourse;
    },
    [courseFilter, orderFilter, searchText]
  );

  const {
    items: filteredOrderItems,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<OrderItem, OrderItemSortKey>({
    compareMap: orderItemSortComparators,
    filterItem: filterOrderItem,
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
    const [ordersResult, coursesResult] = await Promise.allSettled([
      orderApi.getAllOrders(),
      courseApi.getAllCourses(),
    ]);

    if (ordersResult.status === "fulfilled") {
      setOrders(ordersResult.value);
    } else {
      console.error("Error while loading orders:", ordersResult.reason);
      setErrorMessage("Nie udalo sie pobrac zamowien z API.");
    }

    if (coursesResult.status === "fulfilled") {
      setCourses(coursesResult.value);
    } else {
      console.error("Error while loading courses:", coursesResult.reason);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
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

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === selectedOrderItem?.courseId) ?? null,
    [courses, selectedOrderItem?.courseId]
  );

  return {
    courses,
    courseFilter,
    errorMessage,
    filteredOrderItems,
    handleSortChange,
    isLoading,
    loadOrderItems,
    onSelectOrderItem: selectEntity,
    orderFilter,
    orders,
    searchText,
    selectedCourse,
    selectedOrder,
    selectedOrderItem,
    selectedOrderItemId: selectedId,
    setCourseFilter,
    setOrderFilter,
    setSearchText,
    sortDirection,
    sortKey,
  };
}
