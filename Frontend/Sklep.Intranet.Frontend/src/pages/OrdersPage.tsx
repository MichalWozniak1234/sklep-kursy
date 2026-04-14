import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { buyerApi } from "../api/buyerApi";
import { courseApi } from "../api/courseApi";
import { orderApi } from "../api/orderApi";
import OrderFilters from "../components/orders/OrderFilters";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import type { Buyer } from "../types/buyer";
import type { Course } from "../types/course";
import type { CreateOrderRequest, Order, OrderItemRequest, UpdateOrderRequest } from "../types/order";
import type { UpdateOrderStatusRequest } from "../types/orderStatus";

type OrderSortKey = "id" | "orderNumber" | "buyerFullName" | "statusLabel" | "orderedAt" | "totalAmount";
type SortDirection = "asc" | "desc";

interface OrderItemFormState {
  courseId: string;
  quantity: string;
}

interface OrderFormState {
  id: number | null;
  orderNumber: string;
  buyerProfileId: string;
  status: string;
  currency: string;
  discountAmount: string;
  orderedAt: string;
  paidAt: string;
  items: OrderItemFormState[];
}

const emptyFormState: OrderFormState = {
  id: null,
  orderNumber: "",
  buyerProfileId: "",
  status: "0",
  currency: "PLN",
  discountAmount: "0",
  orderedAt: new Date().toISOString().slice(0, 16),
  paidAt: "",
  items: [{ courseId: "", quantity: "1" }],
};

const numericOrderSortKeys: OrderSortKey[] = ["id", "totalAmount"];

const orderStatusOptions = [
  { value: "0", label: "Szkic" },
  { value: "1", label: "Oczekuje na platnosc" },
  { value: "2", label: "Oplacone" },
  { value: "3", label: "Anulowane" },
  { value: "4", label: "Zwrocone" },
  { value: "5", label: "Zakonczone" },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [formState, setFormState] = useState<OrderFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [buyerFilter, setBuyerFilter] = useState("");
  const [sortKey, setSortKey] = useState<OrderSortKey>("orderedAt");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadOrders() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await orderApi.getAllOrders();
      setOrders(data);

      if (data.length > 0) {
        const selectedOrder = data.find((order) => order.id === selectedOrderId) ?? data[0];
        setSelectedOrderId(selectedOrder.id);
        fillFormFromOrder(selectedOrder);
      } else {
        setSelectedOrderId(null);
        setFormState(emptyFormState);
      }
    } catch (error) {
      console.error("Error while loading orders:", error);
      setErrorMessage("Nie udalo sie pobrac zamowien z API.");
    } finally {
      setIsLoading(false);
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

  async function loadCourses() {
    try {
      setCourses(await courseApi.getAllCourses());
    } catch (error) {
      console.error("Error while loading courses:", error);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
    }
  }

  useEffect(() => {
    void loadOrders();
    void loadBuyers();
    void loadCourses();
  }, []);

  function fillFormFromOrder(order: Order) {
    setFormState({
      id: order.id,
      orderNumber: order.orderNumber,
      buyerProfileId: order.buyerProfileId.toString(),
      status: order.status.toString(),
      currency: order.currency,
      discountAmount: order.discountAmount.toString(),
      orderedAt: order.orderedAt.slice(0, 16),
      paidAt: order.paidAt ? order.paidAt.slice(0, 16) : "",
      items: order.items.map((item) => ({
        courseId: item.courseId.toString(),
        quantity: item.quantity.toString(),
      })),
    });
  }

  function handleSelectOrder(order: Order) {
    setSelectedOrderId(order.id);
    fillFormFromOrder(order);
  }

  function handleNewOrder() {
    setSelectedOrderId(null);
    setFormState(emptyFormState);
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setFormState((previousState) => ({ ...previousState, [name]: value }));
  }

  function handleItemChange(index: number, field: keyof OrderItemFormState, value: string) {
    setFormState((previousState) => ({
      ...previousState,
      items: previousState.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  }

  function handleAddItem() {
    setFormState((previousState) => ({
      ...previousState,
      items: [...previousState.items, { courseId: "", quantity: "1" }],
    }));
  }

  function handleRemoveItem(index: number) {
    setFormState((previousState) => ({
      ...previousState,
      items:
        previousState.items.length === 1
          ? previousState.items
          : previousState.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");

    try {
      const parsedBuyerProfileId = Number(formState.buyerProfileId);
      const parsedDiscountAmount = Number(formState.discountAmount);
      const parsedItems: OrderItemRequest[] = formState.items.map((item) => ({
        courseId: Number(item.courseId),
        quantity: Number(item.quantity),
      }));

      if (
        Number.isNaN(parsedBuyerProfileId) ||
        parsedBuyerProfileId <= 0 ||
        Number.isNaN(parsedDiscountAmount) ||
        parsedDiscountAmount < 0 ||
        !formState.currency.trim() ||
        parsedItems.some((item) => Number.isNaN(item.courseId) || item.courseId <= 0 || Number.isNaN(item.quantity) || item.quantity <= 0)
      ) {
        setErrorMessage("Uzupelnij poprawnie kupujacego, walute, rabat i pozycje zamowienia.");
        return;
      }

      const requestPayload: CreateOrderRequest = {
        buyerProfileId: parsedBuyerProfileId,
        status: Number(formState.status),
        currency: formState.currency.trim().toUpperCase(),
        discountAmount: parsedDiscountAmount,
        orderedAt: new Date(formState.orderedAt).toISOString(),
        paidAt: formState.paidAt ? new Date(formState.paidAt).toISOString() : null,
        items: parsedItems,
      };

      if (formState.id === null) {
        await orderApi.createOrder(requestPayload);
      } else {
        const updateRequest: UpdateOrderRequest = { id: formState.id, ...requestPayload };
        await orderApi.updateOrder(updateRequest);
      }

      await loadOrders();
    } catch (error) {
      console.error("Error while saving order:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie zapisac zamowienia.");
      } else {
        setErrorMessage("Nie udalo sie zapisac zamowienia.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateStatus() {
    if (formState.id === null) {
      return;
    }

    setIsUpdatingStatus(true);
    setErrorMessage("");

    try {
      const request: UpdateOrderStatusRequest = {
        id: formState.id,
        status: Number(formState.status),
        paidAt: formState.paidAt ? new Date(formState.paidAt).toISOString() : null,
      };

      await orderApi.updateOrderStatus(request);
      await loadOrders();
    } catch (error) {
      console.error("Error while updating order status:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie zaktualizowac statusu zamowienia.");
      } else {
        setErrorMessage("Nie udalo sie zaktualizowac statusu zamowienia.");
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac to zamowienie?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await orderApi.deleteOrder(formState.id);
      await loadOrders();
    } catch (error) {
      console.error("Error while deleting order:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie usunac zamowienia.");
      } else {
        setErrorMessage("Nie udalo sie usunac zamowienia.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    const selectedOrder = orders.find((order) => order.id === selectedOrderId);
    if (selectedOrder) {
      fillFormFromOrder(selectedOrder);
      return;
    }

    setFormState(emptyFormState);
  }

  function handleSortChange(nextSortKey: OrderSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericOrderSortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredOrders = useMemo(() => {
    const filtered = orders.filter((order) => {
      const haystack = `${order.orderNumber} ${order.buyerFullName} ${order.buyerEmail} ${order.statusLabel}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || order.status === Number(statusFilter);
      const matchesBuyer = !buyerFilter || order.buyerProfileId === Number(buyerFilter);
      return matchesText && matchesStatus && matchesBuyer;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id" || sortKey === "totalAmount") {
        return (left[sortKey] - right[sortKey]) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [orders, searchText, statusFilter, buyerFilter, sortKey, sortDirection]);

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? null;
  const hasPayments = (selectedOrder?.paymentCount ?? 0) > 0;
  const isEditingLocked = formState.id !== null && hasPayments;

  return (
    <AdminPageLayout
      title="Panel zamowien"
      description="Zarzadzaj zamowieniami, pozycjami oraz statusem rozliczenia."
      errorMessage={errorMessage}
      detailsTitle={formState.id === null ? "Nowe zamowienie" : "Edycja zamowienia"}
      listTitle="Zamowienia"
      filters={
        <OrderFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          buyerId={buyerFilter}
          onBuyerIdChange={setBuyerFilter}
          buyers={buyers}
          onRefresh={() => void loadOrders()}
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
                <th><button className="sort-button" onClick={() => handleSortChange("orderNumber")}>Numer{sortKey === "orderNumber" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("buyerFullName")}>Kupujacy{sortKey === "buyerFullName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("statusLabel")}>Status{sortKey === "statusLabel" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("orderedAt")}>Data{sortKey === "orderedAt" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("totalAmount")}>Kwota{sortKey === "totalAmount" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className={selectedOrderId === order.id ? "selected-row" : ""} onClick={() => handleSelectOrder(order)}>
                  <td>{order.id}</td>
                  <td>{order.orderNumber}</td>
                  <td>{order.buyerFullName}</td>
                  <td>{order.statusLabel}</td>
                  <td>{new Date(order.orderedAt).toLocaleString()}</td>
                  <td>{order.totalAmount.toFixed(2)} {order.currency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        <div className="details-form">
          {isEditingLocked ? (
            <div className="empty-box">To zamowienie ma platnosci. Mozesz zmienic tylko status i date platnosci.</div>
          ) : null}

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="orderNumber">Numer</label>
              <input id="orderNumber" name="orderNumber" value={formState.orderNumber || "(generowany automatycznie)"} readOnly />
            </div>
            <div className="field">
              <label htmlFor="buyerProfileId">Kupujacy</label>
              <select id="buyerProfileId" name="buyerProfileId" value={formState.buyerProfileId} onChange={handleInputChange} disabled={isEditingLocked}>
                <option value="">Wybierz kupujacego</option>
                {buyers.map((buyer) => (
                  <option key={buyer.id} value={buyer.id}>{buyer.fullName}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" value={formState.status} onChange={handleInputChange}>
                {orderStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="currency">Waluta</label>
              <input id="currency" name="currency" value={formState.currency} onChange={handleInputChange} disabled={isEditingLocked} />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="orderedAt">Data zamowienia</label>
              <input id="orderedAt" name="orderedAt" type="datetime-local" value={formState.orderedAt} onChange={handleInputChange} disabled={isEditingLocked} />
            </div>
            <div className="field">
              <label htmlFor="paidAt">Data platnosci</label>
              <input id="paidAt" name="paidAt" type="datetime-local" value={formState.paidAt} onChange={handleInputChange} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="discountAmount">Rabat</label>
            <input id="discountAmount" name="discountAmount" value={formState.discountAmount} onChange={handleInputChange} disabled={isEditingLocked} />
          </div>

          <div className="field">
            <label>Pozycje zamowienia</label>
            <div className="filters-stack">
              {formState.items.map((item, index) => (
                <div key={index} className="form-grid-2">
                  <select value={item.courseId} onChange={(event) => handleItemChange(index, "courseId", event.target.value)} disabled={isEditingLocked}>
                    <option value="">Wybierz kurs</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.code} - {course.title}
                      </option>
                    ))}
                  </select>
                  <div className="actions-row">
                    <input value={item.quantity} onChange={(event) => handleItemChange(index, "quantity", event.target.value)} disabled={isEditingLocked} />
                    <button className="btn btn-danger" onClick={() => handleRemoveItem(index)} type="button" disabled={isEditingLocked || formState.items.length === 1}>
                      Usun
                    </button>
                  </div>
                </div>
              ))}
              <div className="actions-row actions-row-end">
                <button className="btn btn-primary" onClick={handleAddItem} type="button" disabled={isEditingLocked}>
                  Dodaj pozycje
                </button>
              </div>
            </div>
          </div>

          {selectedOrder ? (
            <div className="summary-grid">
              <div className="summary-card"><span>Pozycje</span><strong>{selectedOrder.items.length}</strong></div>
              <div className="summary-card"><span>Suma</span><strong>{selectedOrder.subtotalAmount.toFixed(2)} {selectedOrder.currency}</strong></div>
              <div className="summary-card"><span>Do zaplaty</span><strong>{selectedOrder.totalAmount.toFixed(2)} {selectedOrder.currency}</strong></div>
            </div>
          ) : null}

          <div className="actions-row">
            <button className="btn btn-success" onClick={() => void handleSave()} disabled={isSaving || isEditingLocked}>
              {isSaving ? "Zapisywanie..." : "Zapisz dane"}
            </button>
            <button className="btn btn-primary" onClick={() => void handleUpdateStatus()} disabled={isUpdatingStatus || formState.id === null}>
              {isUpdatingStatus ? "Zmiana statusu..." : "Zmien status"}
            </button>
            <button className="btn btn-secondary" onClick={handleCancel} disabled={isSaving || isUpdatingStatus}>Anuluj</button>
            <button className="btn btn-primary" onClick={handleNewOrder} disabled={isSaving || isUpdatingStatus}>Nowe</button>
            {formState.id !== null ? (
              <button className="btn btn-danger" onClick={() => void handleDelete()} disabled={isSaving || isUpdatingStatus}>
                Usun
              </button>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
