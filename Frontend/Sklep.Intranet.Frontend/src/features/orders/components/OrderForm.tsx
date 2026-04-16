import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Buyer } from "@/features/buyers/types/buyer";
import {
  formatCourseEditionOptionLabel,
  isCourseEditionAvailableForOrder,
  type CourseEdition,
} from "@/features/course-editions/types/courseEdition";
import type { Order } from "@/features/orders/types/order";
import {
  orderStatusOptions,
  type EditableOrderField,
  type EditableOrderItemField,
  type OrderFormState,
} from "@/features/orders/types/orderForm";
import { formatMoney } from "@/utils/format";

interface OrderFormProps {
  buyers: Buyer[];
  courseEditions: CourseEdition[];
  formState: OrderFormState;
  isCreating: boolean;
  isEditingLocked: boolean;
  isSaving: boolean;
  isUpdatingStatus: boolean;
  onAddItem: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onRemoveItem: (index: number) => void;
  onSave: () => void;
  onUpdateField: <TField extends EditableOrderField>(
    field: TField,
    value: OrderFormState[TField]
  ) => void;
  onUpdateItemField: (
    index: number,
    field: EditableOrderItemField,
    value: string
  ) => void;
  onUpdateStatus: () => void;
  selectedOrder: Order | null;
}

export default function OrderForm({
  buyers,
  courseEditions,
  formState,
  isCreating,
  isEditingLocked,
  isSaving,
  isUpdatingStatus,
  onAddItem,
  onCancel,
  onDelete,
  onRemoveItem,
  onSave,
  onUpdateField,
  onUpdateItemField,
  onUpdateStatus,
  selectedOrder,
}: OrderFormProps) {
  if (!selectedOrder && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      {isEditingLocked ? (
        <div className="empty-box">
          To zamowienie ma platnosci. Mozesz zmienic tylko status i date platnosci.
        </div>
      ) : null}

      <div className="form-grid-2">
        <Input
          id="orderNumber"
          label="Numer"
          readOnly
          value={formState.orderNumber || "(generowany automatycznie)"}
        />
        <Select
          id="buyerProfileId"
          label="Kupujacy"
          onValueChange={(value) => onUpdateField("buyerProfileId", value)}
          value={formState.buyerProfileId}
          disabled={isEditingLocked}
        >
          <option value="">Wybierz kupujacego</option>
          {buyers.map((buyer) => (
            <option key={buyer.id} value={buyer.id}>
              {buyer.fullName}
            </option>
          ))}
        </Select>
      </div>

      <div className="form-grid-2">
        <Select
          id="status"
          label="Status"
          onValueChange={(value) => onUpdateField("status", value)}
          value={formState.status}
        >
          {orderStatusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Input
          id="currency"
          label="Waluta"
          onValueChange={(value) => onUpdateField("currency", value)}
          value={formState.currency}
          disabled={isEditingLocked}
        />
      </div>

      <div className="form-grid-2">
        <Input
          id="orderedAt"
          label="Data zamowienia"
          onValueChange={(value) => onUpdateField("orderedAt", value)}
          type="datetime-local"
          value={formState.orderedAt}
          disabled={isEditingLocked}
        />
        <Input
          id="paidAt"
          label="Data platnosci"
          onValueChange={(value) => onUpdateField("paidAt", value)}
          type="datetime-local"
          value={formState.paidAt}
        />
      </div>

      <Input
        id="discountAmount"
        label="Rabat"
        onValueChange={(value) => onUpdateField("discountAmount", value)}
        value={formState.discountAmount}
        disabled={isEditingLocked}
      />

      <div className="field">
        <label>Pozycje zamowienia</label>
        <div className="filters-stack">
          {formState.items.map((item, index) => (
            <div key={index} className="form-grid-2">
              <Select
                onValueChange={(value) =>
                  onUpdateItemField(index, "courseEditionId", value)
                }
                value={item.courseEditionId}
                disabled={isEditingLocked}
              >
                <option value="">Wybierz wydanie kursu</option>
                {courseEditions.map((courseEdition) => (
                  <option
                    key={courseEdition.id}
                    value={courseEdition.id}
                    disabled={
                      !isCourseEditionAvailableForOrder(courseEdition) &&
                      item.courseEditionId !== courseEdition.id.toString()
                    }
                  >
                    {formatCourseEditionOptionLabel(courseEdition)}
                  </option>
                ))}
              </Select>
              <div className="actions-row">
                <Input
                  onValueChange={(value) => onUpdateItemField(index, "quantity", value)}
                  value={item.quantity}
                  disabled={isEditingLocked}
                />
                <Button
                  variant="danger"
                  onClick={() => onRemoveItem(index)}
                  disabled={isEditingLocked || formState.items.length === 1}
                >
                  Usun
                </Button>
              </div>
            </div>
          ))}
          <div className="actions-row actions-row-end">
            <Button onClick={onAddItem} disabled={isEditingLocked}>
              Dodaj pozycje
            </Button>
          </div>
        </div>
      </div>

      {selectedOrder ? (
        <div className="summary-grid">
          <div className="summary-card">
            <span>Pozycje</span>
            <strong>{selectedOrder.items.length}</strong>
          </div>
          <div className="summary-card">
            <span>Suma</span>
            <strong>
              {formatMoney(selectedOrder.subtotalAmount, selectedOrder.currency)}
            </strong>
          </div>
          <div className="summary-card">
            <span>Do zaplaty</span>
            <strong>
              {formatMoney(selectedOrder.totalAmount, selectedOrder.currency)}
            </strong>
          </div>
        </div>
      ) : null}

      <div className="actions-row">
        <Button
          variant="success"
          onClick={onSave}
          disabled={isSaving || isEditingLocked}
        >
          {isSaving ? "Zapisywanie..." : "Zapisz dane"}
        </Button>
        <Button
          onClick={onUpdateStatus}
          disabled={isUpdatingStatus || formState.id === null}
        >
          {isUpdatingStatus ? "Zmiana statusu..." : "Zmien status"}
        </Button>
        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={isSaving || isUpdatingStatus}
        >
          Anuluj
        </Button>
        {formState.id !== null ? (
          <Button
            variant="danger"
            onClick={onDelete}
            disabled={isSaving || isUpdatingStatus}
          >
            Usun
          </Button>
        ) : null}
      </div>
    </div>
  );
}
