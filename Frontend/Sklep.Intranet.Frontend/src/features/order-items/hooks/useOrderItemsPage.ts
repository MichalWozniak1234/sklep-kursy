import { useCallback, useEffect, useMemo, useState } from "react";
import { orderItemApi } from "@/features/order-items/api/orderItemApi";
import { toOrderItemDetailsFormState } from "@/features/order-items/mappers/orderItemMappers";
import type { OrderItem } from "@/features/order-items/types/orderItem";
import {
  emptyOrderItemDetailsFormState,
  initialOrderItemFiltersState,
  numericOrderItemSortKeys,
  type OrderItemDetailsFormState,
  type OrderItemSortDirection,
  type OrderItemSortKey,
} from "@/features/order-items/types/orderItemForm";
import { orderApi } from "@/features/orders/api/orderApi";
import { toOrderListItem } from "@/features/orders/mappers/orderMappers";
import type { OrderListItem } from "@/features/orders/types/order";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

function parseOptionalId(value: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function useOrderItemsPage() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedOrderItem, setSelectedOrderItem] = useState<OrderItem | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderListItem | null>(null);
  const [searchText, setSearchTextState] = useState(initialOrderItemFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialOrderItemFiltersState.searchText);
  const [courseFilter, setCourseFilterState] = useState(initialOrderItemFiltersState.courseFilter);
  const [sortKey, setSortKey] = useState<OrderItemSortKey>("id");
  const [sortDirection, setSortDirection] = useState<OrderItemSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { selectEntity, selectedId } = useSelectedEntity<
    OrderItem,
    OrderItemDetailsFormState,
    number
  >({
    emptyFormState: emptyOrderItemDetailsFormState,
    getId: (orderItem) => orderItem.id,
    toFormState: toOrderItemDetailsFormState,
  });

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);
  const setCourseFilter = useCallback(
    (value: string) => resetToFirstPage(() => setCourseFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: OrderItemSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(numericOrderItemSortKeys.includes(nextSortKey) ? "desc" : "asc");
      return nextSortKey;
    });
    setPage(1);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  const serverSearch = useMemo(() => toServerSearch(debouncedSearch), [debouncedSearch]);

  const loadOrderItems = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await orderItemApi.getAllOrderItems({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        courseId: parseOptionalId(courseFilter),
        sortKey,
        sortDirection,
      });
      setOrderItems(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading order items:", error);
      setOrderItems(emptyPagedResult<OrderItem>().items);
      setTotalCount(0);
      setErrorMessage("Nie udało się pobrać pozycji zamówień z API.");
    } finally {
      setIsLoading(false);
    }
  }, [courseFilter, page, serverSearch, sortDirection, sortKey]);

  useEffect(() => {
    void loadOrderItems();
  }, [loadOrderItems]);

  const handleSelectOrderItem = useCallback(
    async (orderItem: OrderItem) => {
      setErrorMessage("");
      setSelectedOrderItem(orderItem);
      selectEntity(orderItem);
      setSelectedOrder(null);

      try {
        const orderDetails = await orderApi.getOrderFormById(orderItem.orderId);
        setSelectedOrder(toOrderListItem(orderDetails));
      } catch (error) {
        console.error("Error while loading order details:", error);
        setErrorMessage("Nie udało się pobrać szczegółów zamówienia z API.");
      }
    },
    [selectEntity]
  );

  return {
    courseFilter,
    errorMessage,
    filteredOrderItems: orderItems,
    handleSortChange,
    isLoading,
    loadOrderItems,
    onSelectOrderItem: handleSelectOrderItem,
    page,
    searchText,
    selectedOrder,
    selectedOrderItem,
    selectedOrderItemId: selectedId,
    setCourseFilter,
    setPage,
    setSearchText,
    sortDirection,
    sortKey,
    totalCount,
  };
}
