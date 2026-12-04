import { useCallback, useEffect, useMemo, useState } from "react";
import { loadStoredAuthSession } from "@/features/auth/utils/authStorage";
import { orderApi } from "@/features/orders/api/orderApi";
import {
  getOrderValidationResult,
  getOrdersApiErrorMessage,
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
  type OrderSortDirection,
  type OrderSortKey,
} from "@/features/orders/types/orderForm";
import type { Order, OrderListItem } from "@/features/orders/types/order";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

function parseOptionalStatus(value: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : undefined;
}

function parseOptionalId(value: string): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function useOrdersPage() {
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchText, setSearchTextState] = useState(initialOrderFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialOrderFiltersState.searchText);
  const [statusFilter, setStatusFilterState] = useState(initialOrderFiltersState.statusFilter);
  const [buyerFilter, setBuyerFilterState] = useState(initialOrderFiltersState.buyerFilter);
  const [sortKey, setSortKey] = useState<OrderSortKey>("id");
  const [sortDirection, setSortDirection] = useState<OrderSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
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

  const resetToFirstPage = useCallback((update: () => void) => {
    update();
    setPage(1);
  }, []);

  const setSearchText = useCallback((value: string) => {
    setSearchTextState(value);
  }, []);
  const setStatusFilter = useCallback(
    (value: string) => resetToFirstPage(() => setStatusFilterState(value)),
    [resetToFirstPage]
  );
  const setBuyerFilter = useCallback(
    (value: string) => resetToFirstPage(() => setBuyerFilterState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: OrderSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" ||
          nextSortKey === "orderedAt" ||
          numericOrderSortKeys.includes(nextSortKey)
          ? "desc"
          : "asc"
      );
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

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await orderApi.getOrderList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
        status: parseOptionalStatus(statusFilter),
        buyerProfileId: parseOptionalId(buyerFilter),
        sortKey,
        sortDirection,
      });
      setOrders(data.items);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error("Error while loading orders:", error);
      setOrders(emptyPagedResult<OrderListItem>().items);
      setTotalCount(0);
      setErrorMessage(
        getOrdersApiErrorMessage(error, "Nie udało się pobrać zamówień z API.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [buyerFilter, page, serverSearch, sortDirection, sortKey, statusFilter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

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
        setErrorMessage("Nie udało się pobrać szczegółów zamówienia z API.");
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
      errorMessage: "Nie udało się zapisać zamówienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(error, "Nie udało się zapisać zamówienia."),
      logLabel: "saving order",
      successMessage: "zapisano pomyślnie",
    });

    if (saveResult.wasSuccessful && saveResult.data) {
      const savedOrder = saveResult.data;
      setValidationErrors({});
      setIsEditModeEnabled(false);
      setSelectedOrder(savedOrder);
      selectEntity(savedOrder);

      if (isCreatingNow) {
        setSortKey("id");
        setSortDirection("desc");
        setPage(1);
      }

      await loadOrders();
    }
  }, [executeCrudActionWithResult, formState, isEditModeEnabled, loadOrders, selectEntity]);

  const handleUpdateStatus = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const { data: updatedOrder, wasSuccessful } = await executeStatusActionWithResult({
      action: async () => orderApi.updateOrderStatus(toUpdateOrderStatusRequest(formState)),
      errorMessage: "Nie udało się zaktualizować statusu zamówienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(error, "Nie udało się zaktualizować statusu zamówienia."),
      logLabel: "updating order status",
    });

    if (wasSuccessful && updatedOrder) {
      setSelectedOrder(updatedOrder);
      selectEntity(updatedOrder);
      await loadOrders();
    }
  }, [executeStatusActionWithResult, formState, loadOrders, selectEntity]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunąć to zamówienie?");
    if (!confirmed) {
      return;
    }

    const wasDeleted = await executeCrudAction({
      action: async () => orderApi.deleteOrder(formState.id!),
      errorMessage: "Nie udało się usunąć zamówienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(error, "Nie udało się usunąć zamówienia."),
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
    buyerFilter,
    canEnableEditMode,
    errorMessage,
    filteredOrders: orders,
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
    page,
    searchText,
    selectedOrder,
    selectedOrderId: selectedId,
    setBuyerFilter,
    setPage,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    successMessage,
    totalCount,
    updateField,
    updateItemField,
    validationErrors,
  };
}
