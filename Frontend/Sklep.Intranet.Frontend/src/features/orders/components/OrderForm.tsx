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
  validationErrors: Record<string, string>;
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
  validationErrors,
}: OrderFormProps) {
  if (!selectedOrder && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="details-form">
      {isEditingLocked ? (
        <div className="empty-box">
          To zamówieńie ma płatności. Moźesz zmienić tylko status i date płatności.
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
          error={validationErrors.buyerProfileId}
          id="buyerProfileId"
          label="Kupujący"
          onValueChange={(value) => onUpdateField("buyerProfileId", value)}
          value={formState.buyerProfileId}
          disabled={isEditingLocked}
        >
          <option value="">Wybierz kupującego</option>
          {buyers.map((buyer) => (
            <option key={buyer.id} value={buyer.id}>
              {buyer.fullName}
            </option>
          ))}
        </Select>
      </div>

      <div className="form-grid-2">
        <Select
          error={validationErrors.status}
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
          error={validationErrors.currency}
          id="currency"
          label="Waluta"
          onValueChange={(value) => onUpdateField("currency", value)}
          value={formState.currency}
          disabled={isEditingLocked}
        />
      </div>

      <div className="form-grid-2">
        <Input
          error={validationErrors.orderedAt}
          id="orderedAt"
          label="Data zamówienia"
          onValueChange={(value) => onUpdateField("orderedAt", value)}
          type="datetime-local"
          value={formState.orderedAt}
          disabled={isEditingLocked}
        />
        <Input
          error={validationErrors.paidAt}
          id="paidAt"
          label="Data płatności"
          onValueChange={(value) => onUpdateField("paidAt", value)}
          type="datetime-local"
          value={formState.paidAt}
        />
      </div>

      <Input
        error={validationErrors.discountAmount}
        id="discountAmount"
        label="Rabat"
        onValueChange={(value) => onUpdateField("discountAmount", value)}
        value={formState.discountAmount}
        disabled={isEditingLocked}
      />

      <div className={`field ${validationErrors.items ? "field-has-error" : ""}`}>
        <label>Pozycje zamówienia</label>
        <div className="filters-stack">
          {formState.items.map((item, index) => (
            <div key={index} className="form-grid-2">
              <Select
                error={validationErrors.items}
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
                  error={validationErrors.items}
                  onValueChange={(value) => onUpdateItemField(index, "quantity", value)}
                  value={item.quantity}
                  disabled={isEditingLocked}
                />
                <Button
                  variant="danger"
                  onClick={() => onRemoveItem(index)}
                  disabled={isEditingLocked || formState.items.length === 1}
                >
                  Usuń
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
        {validationErrors.items ? <span className="field-error">{validationErrors.items}</span> : null}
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
            Usuń
          </Button>
        ) : null}
      </div>
    </div>
  );
}
