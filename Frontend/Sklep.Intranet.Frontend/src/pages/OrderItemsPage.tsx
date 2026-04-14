import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { courseApi } from "../api/courseApi";
import { orderApi } from "../api/orderApi";
import { orderItemApi } from "../api/orderItemApi";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import OrderItemFilters from "../components/orderItems/OrderItemFilters";
import type { Course } from "../types/course";
import type { Order } from "../types/order";
import type { CreateOrderItemRequest, OrderItem, UpdateOrderItemRequest } from "../types/orderItem";

type OrderItemSortKey = "id" | "orderNumber" | "courseCode" | "courseTitle" | "quantity" | "lineTotal";
type SortDirection = "asc" | "desc";

interface OrderItemFormState {
  id: number | null;
  orderId: string;
  courseId: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
  enrollmentCount: number;
}

const emptyFormState: OrderItemFormState = {
  id: null,
  orderId: "",
  courseId: "",
  quantity: "1",
  unitPrice: "0.00",
  lineTotal: "0.00",
  enrollmentCount: 0,
};

const numericOrderItemSortKeys: OrderItemSortKey[] = ["id", "quantity", "lineTotal"];

export default function OrderItemsPage() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedOrderItemId, setSelectedOrderItemId] = useState<number | null>(null);
  const [formState, setFormState] = useState<OrderItemFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
  const [orderFilter, setOrderFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [sortKey, setSortKey] = useState<OrderItemSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadOrderItems() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await orderItemApi.getAllOrderItems();
      setOrderItems(data);

      if (data.length > 0) {
        const selectedItem = data.find((item) => item.id === selectedOrderItemId) ?? data[0];
        setSelectedOrderItemId(selectedItem.id);
        fillFormFromOrderItem(selectedItem);
      } else {
        setSelectedOrderItemId(null);
        setFormState(emptyFormState);
      }
    } catch (error) {
      console.error("Error while loading order items:", error);
      setErrorMessage("Nie udalo sie pobrac pozycji zamowien z API.");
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

  async function loadCourses() {
    try {
      setCourses(await courseApi.getAllCourses());
    } catch (error) {
      console.error("Error while loading courses:", error);
      setErrorMessage("Nie udalo sie pobrac kursow z API.");
    }
  }

  useEffect(() => {
    void loadOrderItems();
    void loadOrders();
    void loadCourses();
  }, []);

  function fillFormFromOrderItem(orderItem: OrderItem) {
    setFormState({
      id: orderItem.id,
      orderId: orderItem.orderId.toString(),
      courseId: orderItem.courseId.toString(),
      quantity: orderItem.quantity.toString(),
      unitPrice: orderItem.unitPrice.toFixed(2),
      lineTotal: orderItem.lineTotal.toFixed(2),
      enrollmentCount: orderItem.enrollmentCount,
    });
  }

  function handleSelectOrderItem(orderItem: OrderItem) {
    setSelectedOrderItemId(orderItem.id);
    fillFormFromOrderItem(orderItem);
  }

  function handleNewOrderItem() {
    setSelectedOrderItemId(null);
    setFormState(emptyFormState);
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setFormState((previousState) => ({ ...previousState, [name]: value }));
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");

    try {
      const parsedOrderId = Number(formState.orderId);
      const parsedCourseId = Number(formState.courseId);
      const parsedQuantity = Number(formState.quantity);

      if (
        Number.isNaN(parsedOrderId) ||
        parsedOrderId <= 0 ||
        Number.isNaN(parsedCourseId) ||
        parsedCourseId <= 0 ||
        Number.isNaN(parsedQuantity) ||
        parsedQuantity <= 0
      ) {
        setErrorMessage("Uzupelnij poprawnie zamowienie, kurs i ilosc.");
        return;
      }

      const requestPayload: CreateOrderItemRequest = {
        orderId: parsedOrderId,
        courseId: parsedCourseId,
        quantity: parsedQuantity,
      };

      if (formState.id === null) {
        await orderItemApi.createOrderItem(requestPayload);
      } else {
        const updateRequest: UpdateOrderItemRequest = { id: formState.id, ...requestPayload };
        await orderItemApi.updateOrderItem(updateRequest);
      }

      await loadOrderItems();
      await loadOrders();
    } catch (error) {
      console.error("Error while saving order item:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie zapisac pozycji zamowienia.");
      } else {
        setErrorMessage("Nie udalo sie zapisac pozycji zamowienia.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac te pozycje zamowienia?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await orderItemApi.deleteOrderItem(formState.id);
      await loadOrderItems();
      await loadOrders();
    } catch (error) {
      console.error("Error while deleting order item:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie usunac pozycji zamowienia.");
      } else {
        setErrorMessage("Nie udalo sie usunac pozycji zamowienia.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    const selectedItem = orderItems.find((item) => item.id === selectedOrderItemId);
    if (selectedItem) {
      fillFormFromOrderItem(selectedItem);
      return;
    }

    setFormState(emptyFormState);
  }

  function handleSortChange(nextSortKey: OrderItemSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericOrderItemSortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredOrderItems = useMemo(() => {
    const filtered = orderItems.filter((item) => {
      const haystack = `${item.orderNumber} ${item.courseCode} ${item.courseTitle}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesOrder = !orderFilter || item.orderId === Number(orderFilter);
      const matchesCourse = !courseFilter || item.courseId === Number(courseFilter);
      return matchesText && matchesOrder && matchesCourse;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id" || sortKey === "quantity" || sortKey === "lineTotal") {
        return (left[sortKey] - right[sortKey]) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [orderItems, searchText, orderFilter, courseFilter, sortKey, sortDirection]);

  const selectedCourse = courses.find((course) => course.id === Number(formState.courseId)) ?? null;

  return (
    <AdminPageLayout
      title="Panel pozycji zamowien"
      description="Zarzadzaj pojedynczymi pozycjami przypisanymi do zamowien."
      errorMessage={errorMessage}
      detailsTitle={formState.id === null ? "Nowa pozycja" : "Edycja pozycji"}
      listTitle="Pozycje zamowien"
      filters={
        <OrderItemFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          orderId={orderFilter}
          onOrderIdChange={setOrderFilter}
          courseId={courseFilter}
          onCourseIdChange={setCourseFilter}
          orders={orders}
          courses={courses}
          onRefresh={() => void loadOrderItems()}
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
                <th><button className="sort-button" onClick={() => handleSortChange("courseCode")}>Kod kursu{sortKey === "courseCode" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("courseTitle")}>Kurs{sortKey === "courseTitle" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("quantity")}>Ilosc{sortKey === "quantity" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
                <th><button className="sort-button" onClick={() => handleSortChange("lineTotal")}>Wartosc{sortKey === "lineTotal" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}</button></th>
              </tr>
            </thead>
            <tbody>
              {filteredOrderItems.map((item) => (
                <tr key={item.id} className={selectedOrderItemId === item.id ? "selected-row" : ""} onClick={() => handleSelectOrderItem(item)}>
                  <td>{item.id}</td>
                  <td>{item.orderNumber}</td>
                  <td>{item.courseCode}</td>
                  <td>{item.courseTitle}</td>
                  <td>{item.quantity}</td>
                  <td>{item.lineTotal.toFixed(2)} zl</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        <div className="details-form">
          <div className="field">
            <label htmlFor="orderId">Zamowienie</label>
            <select id="orderId" name="orderId" value={formState.orderId} onChange={handleInputChange}>
              <option value="">Wybierz zamowienie</option>
              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  {order.orderNumber}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="courseId">Kurs</label>
            <select id="courseId" name="courseId" value={formState.courseId} onChange={handleInputChange}>
              <option value="">Wybierz kurs</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} - {course.title}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="quantity">Ilosc</label>
            <input id="quantity" name="quantity" value={formState.quantity} onChange={handleInputChange} />
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label>Cena jednostkowa</label>
              <input value={selectedCourse ? selectedCourse.price.toFixed(2) : formState.unitPrice} readOnly />
            </div>
            <div className="field">
              <label>Zapisy</label>
              <input value={formState.enrollmentCount.toString()} readOnly />
            </div>
          </div>

          <div className="actions-row">
            <button className="btn btn-success" onClick={() => void handleSave()} disabled={isSaving}>
              {isSaving ? "Zapisywanie..." : "Zapisz"}
            </button>
            <button className="btn btn-secondary" onClick={handleCancel} disabled={isSaving}>
              Anuluj
            </button>
            <button className="btn btn-primary" onClick={handleNewOrderItem} disabled={isSaving}>
              Nowa
            </button>
            {formState.id !== null ? (
              <button className="btn btn-danger" onClick={() => void handleDelete()} disabled={isSaving}>
                Usun
              </button>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
