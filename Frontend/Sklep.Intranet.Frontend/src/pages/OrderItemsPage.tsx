import { useEffect, useMemo, useState } from "react";
import { courseApi } from "../api/courseApi";
import { orderApi } from "../api/orderApi";
import { orderItemApi } from "../api/orderItemApi";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import OrderItemFilters from "../components/orderItems/OrderItemFilters";
import type { Course } from "../types/course";
import type { Order } from "../types/order";
import type { OrderItem } from "../types/orderItem";

type OrderItemSortKey = "id" | "orderNumber" | "courseCode" | "courseTitle" | "quantity" | "lineTotal";
type SortDirection = "asc" | "desc";

const numericOrderItemSortKeys: OrderItemSortKey[] = ["id", "quantity", "lineTotal"];

export default function OrderItemsPage() {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedOrderItemId, setSelectedOrderItemId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState("");
  const [orderFilter, setOrderFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [sortKey, setSortKey] = useState<OrderItemSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadOrderItems() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await orderItemApi.getAllOrderItems();
      setOrderItems(data);
      setSelectedOrderItemId((current) => data.find((item) => item.id === current)?.id ?? data[0]?.id ?? null);
    } catch (error) {
      console.error("Error while loading order items:", error);
      setErrorMessage("Nie udalo sie pobrac pozycji zamowien z API.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadOrderItems();
    void loadOrders();
    void loadCourses();
  }, []);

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

  const selectedOrderItem = orderItems.find((item) => item.id === selectedOrderItemId) ?? null;
  const selectedOrder = orders.find((order) => order.id === selectedOrderItem?.orderId) ?? null;
  const selectedCourse = courses.find((course) => course.id === selectedOrderItem?.courseId) ?? null;

  return (
    <AdminPageLayout
      title="Panel pozycji zamowien"
      description="Przegladaj pozycje przypisane do zamowien. Edycja odbywa sie z poziomu panelu zamowien."
      errorMessage={errorMessage}
      detailsTitle="Szczegoly pozycji"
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
                <tr key={item.id} className={selectedOrderItemId === item.id ? "selected-row" : ""} onClick={() => setSelectedOrderItemId(item.id)}>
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
        selectedOrderItem ? (
          <div className="details-form">
            <div className="field">
              <label>Zamowienie</label>
              <input value={selectedOrderItem.orderNumber} readOnly />
            </div>
            <div className="field">
              <label>Kurs</label>
              <input value={`${selectedOrderItem.courseCode} - ${selectedOrderItem.courseTitle}`} readOnly />
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Ilosc</label>
                <input value={selectedOrderItem.quantity.toString()} readOnly />
              </div>
              <div className="field">
                <label>Cena jednostkowa</label>
                <input value={selectedOrderItem.unitPrice.toFixed(2)} readOnly />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Wartosc pozycji</label>
                <input value={selectedOrderItem.lineTotal.toFixed(2)} readOnly />
              </div>
              <div className="field">
                <label>Liczba zapisow</label>
                <input value={selectedOrderItem.enrollmentCount.toString()} readOnly />
              </div>
            </div>
            {selectedOrder ? (
              <div className="field">
                <label>Status zamowienia</label>
                <input value={selectedOrder.statusLabel} readOnly />
              </div>
            ) : null}
            {selectedCourse ? (
              <div className="field">
                <label>Aktualna cena kursu</label>
                <input value={selectedCourse.price.toFixed(2)} readOnly />
              </div>
            ) : null}
          </div>
        ) : (
          <div className="empty-box">Wybierz pozycje z listy.</div>
        )
      }
    />
  );
}
