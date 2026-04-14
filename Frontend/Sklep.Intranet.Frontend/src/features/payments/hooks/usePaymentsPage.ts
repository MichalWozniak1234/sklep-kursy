import { useCallback, useEffect, useMemo, useState } from "react";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import type { Buyer } from "@/features/buyers/types/buyer";
import { orderApi } from "@/features/orders/api/orderApi";
import type { Order } from "@/features/orders/types/order";
import { paymentApi } from "@/features/payments/api/paymentApi";
import { toPaymentDetailsFormState } from "@/features/payments/mappers/paymentMappers";
import type { Payment } from "@/features/payments/types/payment";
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
  (left: Payment, right: Payment) => number
> = {
  id: (left, right) => left.id - right.id,
  orderNumber: (left, right) => left.orderNumber.localeCompare(right.orderNumber),
  buyerFullName: (left, right) => left.buyerFullName.localeCompare(right.buyerFullName),
  provider: (left, right) => left.provider.localeCompare(right.provider),
  statusLabel: (left, right) => left.statusLabel.localeCompare(right.statusLabel),
  amount: (left, right) => left.amount - right.amount,
};

export function usePaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [searchText, setSearchText] = useState(initialPaymentFiltersState.searchText);
  const [statusFilter, setStatusFilter] = useState(
    initialPaymentFiltersState.statusFilter
  );
  const [orderFilter, setOrderFilter] = useState(initialPaymentFiltersState.orderFilter);
  const [buyerFilter, setBuyerFilter] = useState(initialPaymentFiltersState.buyerFilter);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const { selectEntity, selectedId, syncSelection } = useSelectedEntity<
    Payment,
    PaymentDetailsFormState,
    number
  >({
    emptyFormState: emptyPaymentDetailsFormState,
    getId: (payment) => payment.id,
    toFormState: toPaymentDetailsFormState,
  });

  const filterPayment = useCallback(
    (payment: Payment) => {
      const haystack = [
        payment.orderNumber,
        payment.buyerFullName,
        payment.buyerEmail,
        payment.provider,
        payment.providerPaymentId,
        payment.transactionReference,
        payment.statusLabel,
      ]
        .join(" ")
        .toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || payment.status === Number(statusFilter);
      const matchesOrder = !orderFilter || payment.orderId === Number(orderFilter);
      const matchesBuyer = !buyerFilter || payment.buyerProfileId === Number(buyerFilter);

      return matchesText && matchesStatus && matchesOrder && matchesBuyer;
    },
    [buyerFilter, orderFilter, searchText, statusFilter]
  );

  const {
    items: filteredPayments,
    sortDirection,
    sortKey,
    handleSortChange,
  } = useSortableList<Payment, PaymentSortKey>({
    compareMap: paymentSortComparators,
    filterItem: filterPayment,
    initialSortKey: "id",
    items: payments,
    numericKeys: numericPaymentSortKeys,
  });

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await paymentApi.getAllPayments();
      setPayments(data);
      syncSelection(data);
    } catch (error) {
      console.error("Error while loading payments:", error);
      setErrorMessage("Nie udalo sie pobrac platnosci z API.");
    } finally {
      setIsLoading(false);
    }
  }, [syncSelection]);

  const loadReferenceData = useCallback(async () => {
    const [ordersResult, buyersResult] = await Promise.allSettled([
      orderApi.getAllOrders(),
      buyerApi.getAllBuyers(),
    ]);

    if (ordersResult.status === "fulfilled") {
      setOrders(ordersResult.value);
    } else {
      console.error("Error while loading orders:", ordersResult.reason);
      setErrorMessage("Nie udalo sie pobrac zamowien z API.");
    }

    if (buyersResult.status === "fulfilled") {
      setBuyers(buyersResult.value);
    } else {
      console.error("Error while loading buyers:", buyersResult.reason);
      setErrorMessage("Nie udalo sie pobrac kupujacych z API.");
    }
  }, []);

  useEffect(() => {
    void loadPayments();
    void loadReferenceData();
  }, [loadPayments, loadReferenceData]);

  const selectedPayment = useMemo(
    () => payments.find((payment) => payment.id === selectedId) ?? null,
    [payments, selectedId]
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
    onSelectPayment: selectEntity,
    orderFilter,
    orders,
    searchText,
    selectedOrder,
    selectedPayment,
    selectedPaymentId: selectedId,
    setBuyerFilter,
    setOrderFilter,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
  };
}
