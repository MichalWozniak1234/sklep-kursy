import { useCallback, useEffect, useMemo, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import { orderApi } from "@/features/orders/api/orderApi";
import type { OrderListItem } from "@/features/orders/types/order";
import { paymentApi } from "@/features/payments/api/paymentApi";
import { toPaymentDetailsFormState } from "@/features/payments/mappers/paymentMappers";
import type { Payment, PaymentListItem } from "@/features/payments/types/payment";
import {
  emptyPaymentDetailsFormState,
  initialPaymentFiltersState,
  numericPaymentSortKeys,
  type PaymentDetailsFormState,
  type PaymentSortKey,
} from "@/features/payments/types/paymentForm";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { useSortableList } from "@/hooks/useSortableList";

const paymentSortComparators: Record<
  PaymentSortKey,
  (left: PaymentListItem, right: PaymentListItem) => number
> = {
  id: (left, right) => left.id - right.id,
  orderNumber: (left, right) => left.orderNumber.localeCompare(right.orderNumber),
  buyerFullName: (left, right) => left.buyerFullName.localeCompare(right.buyerFullName),
  provider: (left, right) => left.provider.localeCompare(right.provider),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  amount: (left, right) => left.amount - right.amount,
};

export function usePaymentsPage() {
  const [payments, setPayments] = useState<PaymentListItem[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [orders, setOrders] = useState<OrderListItem[]>([]);
  const [buyers, setBuyers] = useState<BuyerPickerItem[]>([]);
  const [searchText, setSearchText] = useState(initialPaymentFiltersState.searchText);
  const [statusFilter, setStatusFilter] = useState(
    initialPaymentFiltersState.statusFilter
  );
  const [buyerFilter, setBuyerFilter] = useState(initialPaymentFiltersState.buyerFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { selectEntity, selectedId } = useSelectedEntity<
    Payment,
    PaymentDetailsFormState,
    number
  >({
    emptyFormState: emptyPaymentDetailsFormState,
    getId: (payment) => payment.id,
    toFormState: toPaymentDetailsFormState,
  });

  const filterPayment = useCallback(
    (payment: PaymentListItem) => {
      const haystack = [
        payment.orderNumber,
        payment.buyerFullName,
        payment.buyerEmail,
        payment.provider,
        payment.statusLabel,
      ]
        .join(" ")
        .toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || payment.status === Number(statusFilter);
      const matchesBuyer = !buyerFilter || payment.buyerProfileId === Number(buyerFilter);

      return matchesText && matchesStatus && matchesBuyer;
    },
    [buyerFilter, searchText, statusFilter]
  );

  const {
    items: filteredPayments,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<PaymentListItem, PaymentSortKey>({
    compareMap: paymentSortComparators,
    filterItem: filterPayment,
    initialSortDirection: "desc",
    initialSortKey: "id",
    items: payments,
    numericKeys: numericPaymentSortKeys,
  });

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await paymentApi.getPaymentList();
      setPayments(data);
    } catch (error) {
      console.error("Error while loading payments:", error);
      setErrorMessage("Nie udało się pobrać płatności z API.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadReferenceData = useCallback(async () => {
    const [ordersResult, buyersResult] = await Promise.allSettled([
      orderApi.getOrderList(),
      buyerApi.getBuyerPickerItems(),
    ]);

    if (ordersResult.status === "fulfilled") {
      setOrders(ordersResult.value);
    } else {
      console.error("Error while loading orders:", ordersResult.reason);
      setErrorMessage("Nie udało się pobrać zamówień z API.");
    }

    if (buyersResult.status === "fulfilled") {
      setBuyers(buyersResult.value);
    } else {
      console.error("Error while loading buyers:", buyersResult.reason);
      setErrorMessage("Nie udało się pobrać kupujących z API.");
    }
  }, []);

  useEffect(() => {
    void loadPayments();
    void loadReferenceData();
  }, [loadPayments, loadReferenceData]);

  const handleSelectPayment = useCallback(
    async (payment: PaymentListItem) => {
      setErrorMessage("");

      try {
        const paymentDetails = await paymentApi.getPaymentFormById(payment.id);
        setSelectedPayment(paymentDetails);
        selectEntity(paymentDetails);
      } catch (error) {
        console.error("Error while loading payment details:", error);
        setErrorMessage("Nie udalo sie pobrac szczegolow platnosci z API.");
      }
    },
    [selectEntity]
  );

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedPayment?.orderId) ?? null,
    [orders, selectedPayment?.orderId]
  );

  return {
    buyers,
    buyerFilter,
    errorMessage,
    filteredPayments,
    handleSortChange,
    isLoading,
    loadPayments,
    onSelectPayment: handleSelectPayment,
    orders,
    searchText,
    selectedOrder,
    selectedPayment,
    selectedPaymentId: selectedId,
    setBuyerFilter,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
  };
}
