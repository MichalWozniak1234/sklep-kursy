import Input from "@/components/ui/Input";
import type { CourseEdition } from "@/features/course-editions/types/courseEdition";
import type { OrderItem } from "@/features/order-items/types/orderItem";
import type { Order } from "@/features/orders/types/order";
import { formatMoney } from "@/utils/format";

interface OrderItemFormProps {
  selectedCourseEdition: CourseEdition | null;
  selectedOrder: Order | null;
  selectedOrderItem: OrderItem | null;
}

export default function OrderItemForm({
  selectedCourseEdition,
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
      <Input
        label="Glowny prowadzacy"
        readOnly
        value={selectedOrderItem.mainLecturerFullName || "-"}
      />

      <div className="form-grid-2">
        <Input label="Ilosc" readOnly value={selectedOrderItem.quantity.toString()} />
        <Input
          label="Cena jednostkowa"
          readOnly
          value={formatMoney(selectedOrderItem.unitPrice)}
        />
      </div>

      <div className="form-grid-2">
        <Input
          label="Wartosc pozycji"
          readOnly
          value={formatMoney(selectedOrderItem.lineTotal)}
        />
        <Input
          label="Liczba zapisow"
          readOnly
          value={selectedOrderItem.enrollmentCount.toString()}
        />
      </div>

      {selectedOrder ? (
        <Input label="Status zamowienia" readOnly value={selectedOrder.statusLabel} />
      ) : null}
      {selectedCourseEdition ? (
        <Input
          label="Aktualna cena wydania"
          readOnly
          value={formatMoney(selectedCourseEdition.price)}
        />
      ) : null}
    </div>
  );
}
