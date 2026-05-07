import { useCallback, useEffect, useMemo, useState } from "react";
import { loadStoredAuthSession } from "@/features/auth/utils/authStorage";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import type { CoursePickerItem } from "@/features/courses/types/course";
import { orderApi } from "@/features/orders/api/orderApi";
import {
  getOrderValidationResult,
  getOrdersApiErrorMessage,
  toOrderListItem,
  toCreateOrderRequest,
  toOrderFormState,
  toUpdateOrderRequest,
  toUpdateOrderStatusRequest,
} from "@/features/orders/mappers/orderMappers";
import {
  createEmptyOrderFormState,
  createEmptyOrderItemFormState,
  emptyOrderFormState,
  initialOrderFiltersState,
  numericOrderSortKeys,
  type EditableOrderField,
  type EditableOrderItemField,
  type OrderFormState,
  type OrderSortKey,
} from "@/features/orders/types/orderForm";
import type { Order, OrderListItem } from "@/features/orders/types/order";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const orderSortComparators: Record<
  OrderSortKey,
  (left: OrderListItem, right: OrderListItem) => number
> = {
  id: (left, right) => left.id - right.id,
  orderNumber: (left, right) => left.orderNumber.localeCompare(right.orderNumber),
  buyerFullName: (left, right) => left.buyerFullName.localeCompare(right.buyerFullName),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  orderedAt: (left, right) => left.orderedAt.localeCompare(right.orderedAt),
  totalAmount: (left, right) => left.totalAmount - right.totalAmount,
};

export function useOrdersPage() {
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [buyers, setBuyers] = useState<BuyerPickerItem[]>([]);
  const [courses, setCourses] = useState<CoursePickerItem[]>([]);
  const [searchText, setSearchText] = useState(initialOrderFiltersState.searchText);
  const [statusFilter, setStatusFilter] = useState(initialOrderFiltersState.statusFilter);
  const [buyerFilter, setBuyerFilter] = useState(initialOrderFiltersState.buyerFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [tableResetToFirstPageKey, setTableResetToFirstPageKey] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isEditModeEnabled, setIsEditModeEnabled] = useState(false);

  const {
    formState,
    isCreating,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
  } = useSelectedEntity<Order, OrderFormState, number>({
    emptyFormState: emptyOrderFormState,
    getId: (order) => order.id,
    toFormState: toOrderFormState,
  });

  const { isSaving, executeCrudAction, executeCrudActionWithResult } = useCrudActions(
    setErrorMessage,
    setSuccessMessage
  );
  const { isSaving: isUpdatingStatus, executeCrudActionWithResult: executeStatusActionWithResult } =
    useCrudActions(setErrorMessage);
  const isAdmin = useMemo(() => {
    const storedSession = loadStoredAuthSession();
    return storedSession?.user.roles.includes("Admin") ?? false;
  }, []);

  const filterOrder = useCallback(
    (order: OrderListItem) => {
      const haystack = [order.orderNumber, order.buyerFullName, order.buyerEmail, order.statusLabel]
        .join(" ")
        .toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || order.status === Number(statusFilter);
      const matchesBuyer = !buyerFilter || order.buyerProfileId === Number(buyerFilter);

      return matchesText && matchesStatus && matchesBuyer;
    },
    [buyerFilter, searchText, statusFilter]
  );

  const {
    items: filteredOrders,
    sortDirection,
    sortKey,
    handleSortChange,
    setSort,
  } = useSortableList<OrderListItem, OrderSortKey>({
    compareMap: orderSortComparators,
    filterItem: filterOrder,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: orders,
    numericKeys: numericOrderSortKeys,
  });

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await orderApi.getOrderList();
      setOrders(data);
      return data;
    } catch (error) {
      console.error("Error while loading orders:", error);
      setErrorMessage("Nie udalo sie pobrac zamowien z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadReferenceData = useCallback(async () => {
    const [buyersResult] = await Promise.allSettled([
      buyerApi.getBuyerPickerItems(),
    ]);

    if (buyersResult.status === "fulfilled") {
      setBuyers(buyersResult.value);
    } else {
      console.error("Error while loading buyers:", buyersResult.reason);
      setErrorMessage("Nie udalo sie pobrac kupujacych z API.");
    }

  }, []);

  useEffect(() => {
    void loadOrders();
    void loadReferenceData();
  }, [loadOrders, loadReferenceData]);

  useEffect(() => {
    const buyerProfileId = Number(formState.buyerProfileId);

    if (Number.isNaN(buyerProfileId) || buyerProfileId <= 0) {
      setCourses([]);
      return;
    }

    let shouldUseResult = true;

    void orderApi
      .getCoursePickerItemsForOrder(buyerProfileId, formState.id ?? undefined)
      .then((data) => {
        if (shouldUseResult) {
          setCourses(data);
        }
      })
      .catch((error) => {
        if (shouldUseResult) {
          console.error("Error while loading order course picker items:", error);
          setErrorMessage("Nie udalo sie pobrac kursow dla wybranego kupujacego.");
        }
      });

    return () => {
      shouldUseResult = false;
    };
  }, [formState.buyerProfileId, formState.id]);

  const updateField = useCallback(
    <TField extends EditableOrderField>(field: TField, value: OrderFormState[TField]) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          [field]: value,
        };

        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getOrderValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const updateItemField = useCallback(
    (index: number, field: EditableOrderItemField, value: string) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          items: currentFormState.items.map((item, itemIndex) =>
            itemIndex === index ? { ...item, [field]: value } : item
          ),
        };

        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getOrderValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const handleAddItem = useCallback(() => {
    setFormState((currentFormState) => {
      const nextFormState = {
        ...currentFormState,
        items: [...currentFormState.items, createEmptyOrderItemFormState()],
      };

      if (Object.keys(validationErrors).length > 0) {
        const validationResult = getOrderValidationResult(nextFormState);
        setValidationErrors(validationResult.fieldErrors);
        setErrorMessage(validationResult.message);
      }

      return nextFormState;
    });
  }, [setFormState, validationErrors]);

  const handleRemoveItem = useCallback(
    (index: number) => {
      setFormState((currentFormState) => {
        const nextFormState = {
          ...currentFormState,
          items: currentFormState.items.filter((_, itemIndex) => itemIndex !== index),
        };

        if (Object.keys(validationErrors).length > 0) {
          const validationResult = getOrderValidationResult(nextFormState);
          setValidationErrors(validationResult.fieldErrors);
          setErrorMessage(validationResult.message);
        }

        return nextFormState;
      });
    },
    [setFormState, validationErrors]
  );

  const handleSelectOrder = useCallback(
    async (order: OrderListItem) => {
      setValidationErrors({});
      setIsEditModeEnabled(false);
      setErrorMessage("");

      try {
        const orderDetails = await orderApi.getOrderFormById(order.id);
        setSelectedOrder(orderDetails);
        selectEntity(orderDetails);
      } catch (error) {
        console.error("Error while loading order details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow zamowienia z API.");
      }
    },
    [selectEntity]
  );

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    setIsEditModeEnabled(false);
    setSelectedOrder(null);
    resetSelection(true);
    setFormState(createEmptyOrderFormState());
  }, [resetSelection, setFormState]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    setIsEditModeEnabled(false);
    if (selectedOrder) {
      selectEntity(selectedOrder);
      return;
    }

    setFormState(createEmptyOrderFormState());
  }, [selectEntity, selectedOrder, setFormState]);

  const handleSave = useCallback(async () => {
    const validationResult = getOrderValidationResult(formState);
    const isCreatingNow = formState.id === null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const saveResult = await executeCrudActionWithResult({
      action:
        formState.id === null
          ? async () => orderApi.createOrder(toCreateOrderRequest(formState))
          : async () => orderApi.updateOrder(toUpdateOrderRequest(formState, isEditModeEnabled)),
      errorMessage: "Nie udalo sie zapisac zamowienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(error, "Nie udalo sie zapisac zamowienia."),
      logLabel: "saving order",
      successMessage: "zapisano pomyslnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedOrder = saveResult.data;
      setValidationErrors({});
      setIsEditModeEnabled(false);
      setOrders((currentOrders) => {
        if (isCreatingNow) {
          return [toOrderListItem(savedOrder), ...currentOrders];
        }

        return currentOrders.map((order) =>
          order.id === savedOrder.id ? toOrderListItem(savedOrder) : order
        );
      });

      setSelectedOrder(savedOrder);
      selectEntity(savedOrder);

      if (isCreatingNow) {
        setSort("id", "desc");
        setTableResetToFirstPageKey((currentKey) => currentKey + 1);
      }
    }
  }, [executeCrudActionWithResult, formState, isEditModeEnabled, selectEntity, setSort]);

  const handleUpdateStatus = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const { data: updatedOrder, wasSuccessful } = await executeStatusActionWithResult({
      action: async () => orderApi.updateOrderStatus(toUpdateOrderStatusRequest(formState)),
      errorMessage: "Nie udalo sie zaktualizowac statusu zamowienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(error, "Nie udalo sie zaktualizowac statusu zamowienia."),
      logLabel: "updating order status",
    });

    if (wasSuccessful && updatedOrder) {
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.id === updatedOrder.id ? toOrderListItem(updatedOrder) : order
        )
      );
      setSelectedOrder(updatedOrder);
      selectEntity(updatedOrder);
    }
  }, [executeStatusActionWithResult, formState, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac to zamowienie?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => orderApi.deleteOrder(formState.id!),
      errorMessage: "Nie udalo sie usunac zamowienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(error, "Nie udalo sie usunac zamowienia."),
      logLabel: "deleting order",
    });

    if (wasDeleted) {
      setSelectedOrder(null);
      resetSelection();
      await loadOrders();
    }
  }, [executeCrudAction, formState.id, loadOrders, resetSelection]);
  const hasPayments = (selectedOrder?.paymentCount ?? 0) > 0;
  const hasLockedEnrollments = useMemo(
    () => selectedOrder?.items.some((item) => item.enrollmentCount > 0) ?? false,
    [selectedOrder]
  );
  const canEnableEditMode = isAdmin && formState.id !== null;
  const isReadOnly = formState.id !== null && !isCreating && !isEditModeEnabled;

  const handleEnableEditMode = useCallback(() => {
    if (!canEnableEditMode) {
      return;
    }

    setIsEditModeEnabled(true);
  }, [canEnableEditMode]);

  return {
    buyers,
    buyerFilter,
    canEnableEditMode,
    courses,
    errorMessage,
    filteredOrders,
    formState,
    handleAddItem,
    handleCancel,
    handleCreate,
    handleDelete,
    handleEnableEditMode,
    handleRemoveItem,
    handleSave,
    handleSelectOrder,
    handleSortChange,
    handleUpdateStatus,
    isCreating,
    isEditModeEnabled,
    isLoading,
    isReadOnly,
    isSaving,
    isUpdatingStatus,
    hasLockedEnrollments,
    hasPayments,
    isAdmin,
    loadOrders,
    searchText,
    selectedOrder,
    selectedOrderId: selectedId,
    setBuyerFilter,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    successMessage,
    tableResetToFirstPageKey,
    updateField,
    updateItemField,
    validationErrors,
  };
}
