import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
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
import { formatDateTime, formatMoney } from "@/utils/format";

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
  paidAt: (left, right) => (left.paidAt ?? "").localeCompare(right.paidAt ?? ""),
  invoiceNumber: (left, right) => left.invoiceNumber.localeCompare(right.invoiceNumber),
  sourceType: (left, right) => left.sourceType.localeCompare(right.sourceType),
  billingPeriod: (left, right) => left.billingPeriod.localeCompare(right.billingPeriod),
};

function toDateBoundary(value: string, endOfDay: boolean) {
  if (!value) {
    return null;
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (endOfDay) {
    date.setHours(23, 59, 59, 999);
  }

  return date;
}

function escapeCsv(value: string) {
  if (/[",\n;]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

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
  const [paidFrom, setPaidFrom] = useState(initialPaymentFiltersState.paidFrom);
  const [paidTo, setPaidTo] = useState(initialPaymentFiltersState.paidTo);
  const [isLoading, setIsLoading] = useState(false);
  const [isIssuingInvoice, setIsIssuingInvoice] = useState(false);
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
        payment.invoiceNumber,
        payment.sourceType,
        payment.billingPeriod,
      ]
        .join(" ")
        .toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || payment.status === Number(statusFilter);
      const matchesBuyer = !buyerFilter || payment.buyerProfileId === Number(buyerFilter);
      const fromDate = toDateBoundary(paidFrom, false);
      const toDate = toDateBoundary(paidTo, true);
      const paidAt = payment.paidAt ? new Date(payment.paidAt) : null;
      const matchesFrom = !fromDate || (paidAt !== null && paidAt >= fromDate);
      const matchesTo = !toDate || (paidAt !== null && paidAt <= toDate);

      return matchesText && matchesStatus && matchesBuyer && matchesFrom && matchesTo;
    },
    [buyerFilter, paidFrom, paidTo, searchText, statusFilter]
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

  const succeededAmount = useMemo(
    () =>
      filteredPayments
        .filter((payment) => payment.status === 1)
        .reduce((sum, payment) => sum + payment.amount, 0),
    [filteredPayments]
  );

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
        setErrorMessage("Nie udało się pobrać szczegółów płatności z API.");
      }
    },
    [selectEntity]
  );

  const handleDownloadInvoice = useCallback(async () => {
    if (!selectedPayment) {
      return;
    }

    setErrorMessage("");

    try {
      await paymentApi.downloadInvoice(selectedPayment.id);
    } catch (error) {
      console.error("Error while downloading invoice:", error);
      setErrorMessage("Nie udało się pobrać faktury PDF.");
    }
  }, [selectedPayment]);

  const handleIssueInvoice = useCallback(async () => {
    if (!selectedPayment) {
      return;
    }

    setIsIssuingInvoice(true);
    setErrorMessage("");

    try {
      const paymentDetails = await paymentApi.issueInvoice(selectedPayment.id);
      setSelectedPayment(paymentDetails);
      selectEntity(paymentDetails);
      setPayments((current) =>
        current.map((payment) =>
          payment.id === paymentDetails.id
            ? {
                ...payment,
                invoiceId: paymentDetails.invoiceId,
                invoiceNumber: paymentDetails.invoiceNumber,
              }
            : payment
        )
      );
    } catch (error) {
      console.error("Error while issuing invoice:", error);
      const apiMessage =
        axios.isAxiosError(error) &&
        error.response?.data &&
        typeof error.response.data === "object" &&
        "message" in error.response.data &&
        typeof (error.response.data as { message?: unknown }).message === "string"
          ? (error.response.data as { message: string }).message
          : "";
      setErrorMessage(apiMessage || "Nie udało się wystawić faktury.");
    } finally {
      setIsIssuingInvoice(false);
    }
  }, [selectEntity, selectedPayment]);

  const handleExportCsv = useCallback(() => {
    const header = [
      "Id",
      "Zamówienie",
      "Kupujący",
      "Email",
      "Provider",
      "Status",
      "Kwota",
      "Waluta",
      "Data wpłaty",
      "Numer FV",
      "Źródło",
      "Okres",
    ];
    const rows = filteredPayments.map((payment) => [
      String(payment.id),
      payment.orderNumber,
      payment.buyerFullName,
      payment.buyerEmail,
      payment.provider,
      payment.statusLabel,
      formatMoney(payment.amount),
      payment.currency,
      formatDateTime(payment.paidAt, ""),
      payment.invoiceNumber,
      payment.sourceType,
      payment.billingPeriod,
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => escapeCsv(cell)).join(";"))
      .join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = "rejestr-wplat.csv";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  }, [filteredPayments]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedPayment?.orderId) ?? null,
    [orders, selectedPayment?.orderId]
  );

  return {
    buyers,
    buyerFilter,
    errorMessage,
    filteredPayments,
    handleDownloadInvoice,
    handleExportCsv,
    handleIssueInvoice,
    handleSortChange,
    isIssuingInvoice,
    isLoading,
    loadPayments,
    onSelectPayment: handleSelectPayment,
    orders,
    paidFrom,
    paidTo,
    searchText,
    selectedOrder,
    selectedPayment,
    selectedPaymentId: selectedId,
    setBuyerFilter,
    setPaidFrom,
    setPaidTo,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    succeededAmount,
  };
}
