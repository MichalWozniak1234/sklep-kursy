import { useEffect, useMemo, useState } from "react";
import { buyerApi } from "../api/buyerApi";
import { orderApi } from "../api/orderApi";
import { paymentApi } from "../api/paymentApi";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import PaymentFilters from "../components/payments/PaymentFilters";
import type { Buyer } from "../types/buyer";
import type { Order } from "../types/order";
import type { Payment } from "../types/payment";

type PaymentSortKey =
  | "id"
  | "orderNumber"
  | "buyerFullName"
  | "provider"
  | "statusLabel"
  | "amount";
type SortDirection = "asc" | "desc";

const numericPaymentSortKeys: PaymentSortKey[] = ["id", "amount"];

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [selectedPaymentId, setSelectedPaymentId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [orderFilter, setOrderFilter] = useState("");
  const [buyerFilter, setBuyerFilter] = useState("");
  const [sortKey, setSortKey] = useState<PaymentSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadPayments() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await paymentApi.getAllPayments();
      setPayments(data);
      setSelectedPaymentId((current) => data.find((item) => item.id === current)?.id ?? data[0]?.id ?? null);
    } catch (error) {
      console.error("Error while loading payments:", error);
      setErrorMessage("Nie udalo sie pobrac platnosci z API.");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadOrders() {
    try {
      setOrders(await orderApi.getAllOrders());
    } catch (error) {
      console.error("Error while loading orders:", error);
      setErrorMessage("Nie udalo sie pobrac zamowien z API.");
    }
  }

  async function loadBuyers() {
    try {
      setBuyers(await buyerApi.getAllBuyers());
    } catch (error) {
      console.error("Error while loading buyers:", error);
      setErrorMessage("Nie udalo sie pobrac kupujacych z API.");
    }
  }

  useEffect(() => {
    void loadPayments();
    void loadOrders();
    void loadBuyers();
  }, []);

  function handleSortChange(nextSortKey: PaymentSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericPaymentSortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredPayments = useMemo(() => {
    const filtered = payments.filter((payment) => {
      const haystack =
        `${payment.orderNumber} ${payment.buyerFullName} ${payment.buyerEmail} ${payment.provider} ${payment.providerPaymentId} ${payment.transactionReference} ${payment.statusLabel}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || payment.status === Number(statusFilter);
      const matchesOrder = !orderFilter || payment.orderId === Number(orderFilter);
      const matchesBuyer = !buyerFilter || payment.buyerProfileId === Number(buyerFilter);
      return matchesText && matchesStatus && matchesOrder && matchesBuyer;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id" || sortKey === "amount") {
        return (left[sortKey] - right[sortKey]) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [payments, searchText, statusFilter, orderFilter, buyerFilter, sortKey, sortDirection]);

  const selectedPayment = payments.find((payment) => payment.id === selectedPaymentId) ?? null;
  const selectedOrder = orders.find((order) => order.id === selectedPayment?.orderId) ?? null;

  return (
    <AdminPageLayout
      title="Panel platnosci"
      description="Przegladaj platnosci przypisane do zamowien. Modul jest tylko do odczytu."
      errorMessage={errorMessage}
      detailsTitle="Szczegoly platnosci"
      listTitle="Platnosci"
      filters={
        <PaymentFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          orderId={orderFilter}
          onOrderIdChange={setOrderFilter}
          buyerId={buyerFilter}
          onBuyerIdChange={setBuyerFilter}
          orders={orders}
          buyers={buyers}
          onRefresh={() => void loadPayments()}
        />
      }
      list={
        isLoading ? (
          <div className="empty-box">Ladowanie...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th><button className="sort-button" onClick={() => handleSortChange("id")}>Id{sortKey === "id" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("orderNumber")}>Zamowienie{sortKey === "orderNumber" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("buyerFullName")}>Kupujacy{sortKey === "buyerFullName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("provider")}>Provider{sortKey === "provider" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("statusLabel")}>Status{sortKey === "statusLabel" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("amount")}>Kwota{sortKey === "amount" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className={selectedPaymentId === payment.id ? "selected-row" : ""}
                  onClick={() => setSelectedPaymentId(payment.id)}
                >
                  <td>{payment.id}</td>
                  <td>{payment.orderNumber}</td>
                  <td>{payment.buyerFullName}</td>
                  <td>{payment.provider}</td>
                  <td>{payment.statusLabel}</td>
                  <td>{payment.amount.toFixed(2)} {payment.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        selectedPayment ? (
          <div className="details-form">
            <div className="field">
              <label>Zamowienie</label>
              <input value={selectedPayment.orderNumber} readOnly />
            </div>
            <div className="field">
              <label>Kupujacy</label>
              <input value={selectedPayment.buyerFullName} readOnly />
            </div>
            <div className="field">
              <label>Email kupujacego</label>
              <input value={selectedPayment.buyerEmail} readOnly />
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Provider</label>
                <input value={selectedPayment.provider} readOnly />
              </div>
              <div className="field">
                <label>Status</label>
                <input value={selectedPayment.statusLabel} readOnly />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Id platnosci providera</label>
                <input value={selectedPayment.providerPaymentId} readOnly />
              </div>
              <div className="field">
                <label>Referencja transakcji</label>
                <input value={selectedPayment.transactionReference} readOnly />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Kwota</label>
                <input value={`${selectedPayment.amount.toFixed(2)} ${selectedPayment.currency}`} readOnly />
              </div>
              <div className="field">
                <label>Data platnosci</label>
                <input value={selectedPayment.paidAt ? new Date(selectedPayment.paidAt).toLocaleString() : "-"} readOnly />
              </div>
            </div>
            <div className="field">
              <label>Data utworzenia wpisu</label>
              <input value={new Date(selectedPayment.createDatetimeAt).toLocaleString()} readOnly />
            </div>
            {selectedOrder ? (
              <div className="summary-grid">
                <div className="summary-card"><span>Status zamowienia</span><strong>{selectedOrder.statusLabel}</strong></div>
                <div className="summary-card"><span>Kwota zamowienia</span><strong>{selectedOrder.totalAmount.toFixed(2)} {selectedOrder.currency}</strong></div>
                <div className="summary-card"><span>Liczba pozycji</span><strong>{selectedOrder.items.length}</strong></div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="empty-box">Wybierz platnosc z listy.</div>
        )
      }
    />
  );
}
