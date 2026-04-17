import { useCallback, useEffect, useMemo, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import { courseEditionApi } from "@/features/course-editions/api/courseEditionApi";
import type { CourseEdition } from "@/features/course-editions/types/courseEdition";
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
  type OrderSortKey,
} from "@/features/orders/types/orderForm";
import type { Buyer } from "@/features/buyers/types/buyer";
import type { Order } from "@/features/orders/types/order";
import { useCrudActions } from "@/hooks/useCrudActions";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const orderSortComparators: Record<OrderSortKey, (left: Order, right: Order) => number> = {
  id: (left, right) => left.id - right.id,
  orderNumber: (left, right) => left.orderNumber.localeCompare(right.orderNumber),
  buyerFullName: (left, right) => left.buyerFullName.localeCompare(right.buyerFullName),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  orderedAt: (left, right) => left.orderedAt.localeCompare(right.orderedAt),
  totalAmount: (left, right) => left.totalAmount - right.totalAmount,
};

export function useOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [courseEditions, setCourseEditions] = useState<CourseEdition[]>([]);
  const [searchText, setSearchText] = useState(initialOrderFiltersState.searchText);
  const [statusFilter, setStatusFilter] = useState(initialOrderFiltersState.statusFilter);
  const [buyerFilter, setBuyerFilter] = useState(initialOrderFiltersState.buyerFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const {
    formState,
    isCreating,
    restoreFormState,
    resetSelection,
    selectEntity,
    selectedId,
    setFormState,
    syncSelection,
  } = useSelectedEntity<Order, OrderFormState, number>({
    emptyFormState: emptyOrderFormState,
    getId: (order) => order.id,
    toFormState: toOrderFormState,
  });

  const { isSaving, executeCrudAction } = useCrudActions(setErrorMessage, setSuccessMessage);
  const { isSaving: isUpdatingStatus, executeCrudAction: executeStatusAction } =
    useCrudActions(setErrorMessage);

  const filterOrder = useCallback(
    (order: Order) => {
      const haystack = [
        order.orderNumber,
        order.buyerFullName,
        order.buyerEmail,
        order.statusLabel,
      ]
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
  } = useSortableList<Order, OrderSortKey>({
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
      const data = await orderApi.getAllOrders();
      setOrders(data);
      syncSelection(data);
      return data;
    } catch (error) {
      console.error("Error while loading orders:", error);
      setErrorMessage("Nie udało się pobrać zamówień z API.");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    const [buyersResult, courseEditionsResult] = await Promise.allSettled([
      buyerApi.getAllBuyers(),
      courseEditionApi.getAllCourseEditions(),
    ]);

    if (buyersResult.status === "fulfilled") {
      setBuyers(buyersResult.value);
    } else {
      console.error("Error while loading buyers:", buyersResult.reason);
      setErrorMessage("Nie udało się pobrać kupujących z API.");
    }

    if (courseEditionsResult.status === "fulfilled") {
      setCourseEditions(courseEditionsResult.value);
    } else {
      console.error("Error while loading course editions:", courseEditionsResult.reason);
      setErrorMessage("Nie udało się pobrać wydań kursów z API.");
    }
  }, []);

  useEffect(() => {
    void loadOrders();
    void loadReferenceData();
  }, [loadOrders, loadReferenceData]);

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
    setFormState((currentFormState) => ({
      ...currentFormState,
      items: [...currentFormState.items, createEmptyOrderItemFormState()],
    }));
  }, [setFormState]);

  const handleRemoveItem = useCallback(
    (index: number) => {
      setFormState((currentFormState) => ({
        ...currentFormState,
        items:
          currentFormState.items.length === 1
            ? currentFormState.items
            : currentFormState.items.filter((_, itemIndex) => itemIndex !== index),
      }));
    },
    [setFormState]
  );

  const handleSelectOrder = useCallback(
    (order: Order) => {
      setValidationErrors({});
      selectEntity(order);
    },
    [selectEntity]
  );

  const handleCreate = useCallback(() => {
    setValidationErrors({});
    resetSelection(true);
    setFormState(createEmptyOrderFormState());
  }, [resetSelection, setFormState]);

  const handleCancel = useCallback(() => {
    setValidationErrors({});
    const restoredOrder = restoreFormState(orders);
    if (!restoredOrder) {
      setFormState(createEmptyOrderFormState());
    }
  }, [orders, restoreFormState, setFormState]);

  const handleSave = useCallback(async () => {
    const validationResult = getOrderValidationResult(formState);
    const isCreating = formState.id === null;
    const createdOrderSnapshot = isCreating ? toCreateOrderRequest(formState) : null;

    if (validationResult.message) {
      setValidationErrors(validationResult.fieldErrors);
      setErrorMessage(validationResult.message);
      return;
    }

    const wasSaved = await executeCrudAction({
      action:
        formState.id === null
          ? async () => orderApi.createOrder(toCreateOrderRequest(formState))
          : async () => orderApi.updateOrder(toUpdateOrderRequest(formState)),
      errorMessage: "Nie udało się zapisać zamówienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(error, "Nie udało się zapisać zamówienia."),
      logLabel: "saving order",
      successMessage: "zapisano pomyślnie",
    });

    if (wasSaved) {
      setValidationErrors({});
      const loadedOrders = await loadOrders();

      if (createdOrderSnapshot) {
        const createdOrder = loadedOrders.find(
          (order) =>
            order.buyerProfileId === createdOrderSnapshot.buyerProfileId &&
            order.status === createdOrderSnapshot.status &&
            order.currency === createdOrderSnapshot.currency &&
            order.discountAmount === createdOrderSnapshot.discountAmount &&
            order.orderedAt === createdOrderSnapshot.orderedAt &&
            order.paidAt === createdOrderSnapshot.paidAt &&
            order.items.length === createdOrderSnapshot.items.length &&
            order.items.every((item, index) => {
              const createdItem = createdOrderSnapshot.items[index];
              return (
                item.courseEditionId === createdItem.courseEditionId &&
                item.quantity === createdItem.quantity
              );
            })
        );

        if (createdOrder) {
          selectEntity(createdOrder);
        }
      }
    }
  }, [executeCrudAction, formState, loadOrders, selectEntity]);

  const handleUpdateStatus = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const wasUpdated = await executeStatusAction({
      action: async () => orderApi.updateOrderStatus(toUpdateOrderStatusRequest(formState)),
      errorMessage: "Nie udało się zaktualizować statusu zamówienia.",
      getErrorMessage: (error) =>
        getOrdersApiErrorMessage(
          error,
          "Nie udało się zaktualizować statusu zamówienia."
        ),
      logLabel: "updating order status",
    });

    if (wasUpdated) {
      await loadOrders();
    }
  }, [executeStatusAction, formState, loadOrders]);

  const handleDelete = useCallback(async () => {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunąć to zamówieńie?");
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
      await loadOrders();
    }
  }, [executeCrudAction, formState.id, loadOrders]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedId) ?? null,
    [orders, selectedId]
  );
  const hasPayments = (selectedOrder?.paymentCount ?? 0) > 0;
  const isEditingLocked = formState.id !== null && hasPayments;

  return {
    buyers,
    buyerFilter,
    courseEditions,
    errorMessage,
    successMessage,
    filteredOrders,
    formState,
    handleAddItem,
    handleCancel,
    handleCreate,
    handleDelete,
    handleRemoveItem,
    handleSave,
    handleSelectOrder,
    handleSortChange,
    handleUpdateStatus,
    isCreating,
    isEditingLocked,
    isLoading,
    isSaving,
    isUpdatingStatus,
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
    updateField,
    updateItemField,
    validationErrors,
  };
}
