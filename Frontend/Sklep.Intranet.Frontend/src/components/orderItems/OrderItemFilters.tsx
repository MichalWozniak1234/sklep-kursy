import type { Course } from "../../types/course";
import type { Order } from "../../types/order";

interface OrderItemFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  orderId: string;
  onOrderIdChange: (value: string) => void;
  courseId: string;
  onCourseIdChange: (value: string) => void;
  orders: Order[];
  courses: Course[];
  onRefresh: () => void;
}

export default function OrderItemFilters({
  searchText,
  onSearchTextChange,
  orderId,
  onOrderIdChange,
  courseId,
  onCourseIdChange,
  orders,
  courses,
  onRefresh,
}: OrderItemFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <div className="field field-wide">
          <label htmlFor="orderItemSearchText">Wyszukiwanie</label>
          <input
            id="orderItemSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Numer zamowienia, kod kursu, nazwa kursu..."
          />
        </div>

        <div className="field">
          <label htmlFor="orderItemOrderId">Zamowienie</label>
          <select id="orderItemOrderId" value={orderId} onChange={(event) => onOrderIdChange(event.target.value)}>
            <option value="">Wszystkie</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.orderNumber}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="orderItemCourseId">Kurs</label>
          <select id="orderItemCourseId" value={courseId} onChange={(event) => onCourseIdChange(event.target.value)}>
            <option value="">Wszystkie</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="actions-row actions-row-end">
        <button className="btn btn-primary" onClick={onRefresh}>
          Odswiez
        </button>
      </div>
    </div>
  );
}
