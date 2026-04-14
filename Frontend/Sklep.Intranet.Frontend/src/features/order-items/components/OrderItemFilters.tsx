import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Course } from "@/features/courses/types/course";
import type { Order } from "@/features/orders/types/order";

interface OrderItemFiltersProps {
  courseId: string;
  courses: Course[];
  onCourseIdChange: (value: string) => void;
  onOrderIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  orderId: string;
  orders: Order[];
  searchText: string;
}

export default function OrderItemFilters({
  courseId,
  courses,
  onCourseIdChange,
  onOrderIdChange,
  onRefresh,
  onSearchTextChange,
  orderId,
  orders,
  searchText,
}: OrderItemFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <Input
          containerClassName="field-wide"
          id="orderItemSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Numer zamowienia, kod kursu, nazwa kursu..."
          value={searchText}
        />

        <Select
          id="orderItemOrderId"
          label="Zamowienie"
          onValueChange={onOrderIdChange}
          value={orderId}
        >
          <option value="">Wszystkie</option>
          {orders.map((order) => (
            <option key={order.id} value={order.id}>
              {order.orderNumber}
            </option>
          ))}
        </Select>

        <Select
          id="orderItemCourseId"
          label="Kurs"
          onValueChange={onCourseIdChange}
          value={courseId}
        >
          <option value="">Wszystkie</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} - {course.title}
            </option>
          ))}
        </Select>
      </div>

      <div className="actions-row actions-row-end">
        <Button onClick={onRefresh}>Odswiez</Button>
      </div>
    </div>
  );
}
