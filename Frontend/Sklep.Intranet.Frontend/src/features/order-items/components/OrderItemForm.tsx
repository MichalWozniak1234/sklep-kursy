import Input from "@/components/ui/Input";
import type { CoursePickerItem } from "@/features/courses/types/course";
import type { OrderItem } from "@/features/order-items/types/orderItem";
import type { OrderListItem } from "@/features/orders/types/order";
import { formatMoney } from "@/utils/format";

interface OrderItemFormProps {
  selectedCourse: CoursePickerItem | null;
  selectedOrder: OrderListItem | null;
  selectedOrderItem: OrderItem | null;
}

export default function OrderItemForm({
  selectedCourse,
  selectedOrder,
  selectedOrderItem,
}: OrderItemFormProps) {
  if (!selectedOrderItem) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      <Input label="Zamowienie" readOnly value={selectedOrderItem.orderNumber} />
      <Input
        label="Kurs"
        readOnly
        value={`${selectedOrderItem.courseCode} - ${selectedOrderItem.courseTitle}`}
      />
      <Input label="Semestr" readOnly value={selectedOrderItem.semesterName} />
      <Input label="Prowadzacy" readOnly value={selectedOrderItem.lecturerFullName || "-"} />

      <div className="form-grid-2">
        <Input label="Ilosc" numeric readOnly value={selectedOrderItem.quantity.toString()} />
        <Input
          label="Cena jednostkowa"
          readOnly
          suffix="PLN"
          value={formatMoney(selectedOrderItem.unitPrice)}
        />
      </div>

      <div className="form-grid-2">
        <Input
          label="Wartosc pozycji"
          readOnly
          suffix="PLN"
          value={formatMoney(selectedOrderItem.lineTotal)}
        />
        <Input
          label="Liczba zapisow"
          numeric
          readOnly
          value={selectedOrderItem.enrollmentCount.toString()}
        />
      </div>

      {selectedOrder ? (
        <Input label="Status zamowienia" readOnly value={selectedOrder.statusLabel} />
      ) : null}
      {selectedCourse ? (
        <Input
          label="Aktualna cena kursu"
          readOnly
          suffix="PLN"
          value={formatMoney(selectedCourse.price)}
        />
      ) : null}
    </div>
  );
}
