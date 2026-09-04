import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { orderApi } from "@/features/orders/api/orderApi";
import { toOrderListItem } from "@/features/orders/mappers/orderMappers";
import type { OrderListItem } from "@/features/orders/types/order";
import { paymentApi } from "@/features/payments/api/paymentApi";
import { toPaymentDetailsFormState } from "@/features/payments/mappers/paymentMappers";
import type { Payment, PaymentListItem } from "@/features/payments/types/payment";
import {
  emptyPaymentDetailsFormState,
  initialPaymentFiltersState,
  numericPaymentSortKeys,
  type PaymentDetailsFormState,
  type PaymentSortDirection,
  type PaymentSortKey,
} from "@/features/payments/types/paymentForm";
import { useSelectedEntity } from "@/hooks/useSelectedEntity";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";
import { formatDateTime, formatMoney } from "@/utils/format";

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

function escapeCsv(value: string) {
  if (/[",\n;]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export function usePaymentsPage() {
  const [payments, setPayments] = useState<PaymentListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [succeededAmount, setSucceededAmount] = useState(0);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderListItem | null>(null);
  const [searchText, setSearchTextState] = useState(initialPaymentFiltersState.searchText);
  const [debouncedSearch, setDebouncedSearch] = useState(initialPaymentFiltersState.searchText);
  const [statusFilter, setStatusFilterState] = useState(initialPaymentFiltersState.statusFilter);
  const [buyerFilter, setBuyerFilterState] = useState(initialPaymentFiltersState.buyerFilter);
  const [paidFrom, setPaidFromState] = useState(initialPaymentFiltersState.paidFrom);
  const [paidTo, setPaidToState] = useState(initialPaymentFiltersState.paidTo);
  const [sortKey, setSortKey] = useState<PaymentSortKey>("id");
  const [sortDirection, setSortDirection] = useState<PaymentSortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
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
  const setPaidFrom = useCallback(
    (value: string) => resetToFirstPage(() => setPaidFromState(value)),
    [resetToFirstPage]
  );
  const setPaidTo = useCallback(
    (value: string) => resetToFirstPage(() => setPaidToState(value)),
    [resetToFirstPage]
  );

  const handleSortChange = useCallback((nextSortKey: PaymentSortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === nextSortKey) {
        setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
        return currentKey;
      }

      setSortDirection(
        nextSortKey === "id" ||
          nextSortKey === "paidAt" ||
          numericPaymentSortKeys.includes(nextSortKey)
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

  const listQuery = useMemo(
    () => ({
      page,
      pageSize: DEFAULT_PAGE_SIZE,
      search: serverSearch,
      status: parseOptionalStatus(statusFilter),
      buyerProfileId: parseOptionalId(buyerFilter),
      paidFrom: paidFrom || undefined,
      paidTo: paidTo || undefined,
      sortKey,
      sortDirection,
    }),
    [buyerFilter, page, paidFrom, paidTo, serverSearch, sortDirection, sortKey, statusFilter]
  );

  const loadPayments = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await paymentApi.getPaymentList(listQuery);
      setPayments(data.items);
      setTotalCount(data.totalCount);
      setSucceededAmount(data.succeededAmount);
    } catch (error) {
      console.error("Error while loading payments:", error);
      const empty = emptyPagedResult<PaymentListItem>();
      setPayments(empty.items);
      setTotalCount(0);
      setSucceededAmount(0);
      setErrorMessage("Nie udało się pobrać płatności z API.");
    } finally {
      setIsLoading(false);
    }
  }, [listQuery]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const handleSelectPayment = useCallback(
    async (payment: PaymentListItem) => {
      setErrorMessage("");
      setSelectedOrder(null);

      try {
        const paymentDetails = await paymentApi.getPaymentFormById(payment.id);
        setSelectedPayment(paymentDetails);
        selectEntity(paymentDetails);

        if (paymentDetails.orderId) {
          const orderDetails = await orderApi.getOrderFormById(paymentDetails.orderId);
          setSelectedOrder(toOrderListItem(orderDetails));
        }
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

  const handleExportCsv = useCallback(async () => {
    setIsExporting(true);
    setErrorMessage("");

    try {
      const exportedPayments = await paymentApi.exportPaymentList({
        ...listQuery,
        page: 1,
      });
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
      const rows = exportedPayments.map((payment) => [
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

      if (exportedPayments.length >= 10000) {
        setErrorMessage("Wyeksportowano pierwsze 10 000 wpłat pasujących do filtrów.");
      }
    } catch (error) {
      console.error("Error while exporting payments:", error);
      setErrorMessage("Nie udało się wyeksportować płatności.");
    } finally {
      setIsExporting(false);
    }
  }, [listQuery]);

  return {
    buyerFilter,
    errorMessage,
    filteredPayments: payments,
    handleDownloadInvoice,
    handleExportCsv,
    handleIssueInvoice,
    handleSortChange,
    isExporting,
    isIssuingInvoice,
    isLoading,
    loadPayments,
    onSelectPayment: handleSelectPayment,
    page,
    paidFrom,
    paidTo,
    searchText,
    selectedOrder,
    selectedPayment,
    selectedPaymentId: selectedId,
    setBuyerFilter,
    setPage,
    setPaidFrom,
    setPaidTo,
    setSearchText,
    setStatusFilter,
    sortDirection,
    sortKey,
    statusFilter,
    succeededAmount,
    totalCount,
  };
}
