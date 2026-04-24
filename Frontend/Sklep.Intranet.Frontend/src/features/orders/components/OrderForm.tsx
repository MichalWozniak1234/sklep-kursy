import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Buyer } from "@/features/buyers/types/buyer";
import {
  formatCourseOptionLabel,
  type Course,
} from "@/features/courses/types/course";
import OrderBuyerPickerModal from "@/features/orders/components/OrderBuyerPickerModal";
import OrderCoursePickerModal from "@/features/orders/components/OrderCoursePickerModal";
import type { Order } from "@/features/orders/types/order";
import {
  orderStatusOptions,
  type EditableOrderField,
  type EditableOrderItemField,
  type OrderFormState,
} from "@/features/orders/types/orderForm";
import { formatMoney } from "@/utils/format";

interface OrderFormProps {
  alreadyPurchasedCourseIds: number[];
  buyers: Buyer[];
  courses: Course[];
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
  alreadyPurchasedCourseIds,
  buyers,
  courses,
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
  const [isBuyerModalOpen, setIsBuyerModalOpen] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [activeCourseItemIndex, setActiveCourseItemIndex] = useState<number | null>(null);
  const selectedBuyerLabel = useMemo(() => {
    if (formState.buyerProfileId) {
      const match = buyers.find((buyer) => String(buyer.id) === formState.buyerProfileId);
      if (match) {
        return match.fullName;
      }
    }
    return "Wybierz kupującego";
  }, [buyers, formState.buyerProfileId]);

  const selectedCourseLabelByIndex = useMemo(() => {
    return formState.items.map((item) => {
      if (!item.courseId) {
        return "Wybierz kurs";
      }

      const match = courses.find((course) => String(course.id) === item.courseId);
      return match ? formatCourseOptionLabel(match) : "Wybrany kurs";
    });
  }, [courses, formState.items]);

  const selectedCourseIdForActiveIndex =
    activeCourseItemIndex === null ? "" : formState.items[activeCourseItemIndex]?.courseId ?? "";
  const blockedCourseIdsForActiveIndex = useMemo(() => {
    if (activeCourseItemIndex === null) {
      return alreadyPurchasedCourseIds;
    }

    return Array.from(
      new Set([
        ...alreadyPurchasedCourseIds,
        ...formState.items
          .filter((_, index) => index !== activeCourseItemIndex)
          .map((item) => Number(item.courseId))
          .filter((courseId) => !Number.isNaN(courseId) && courseId > 0),
      ])
    );
  }, [activeCourseItemIndex, alreadyPurchasedCourseIds, formState.items]);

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
        <div className={`field ${validationErrors.buyerProfileId ? "field-has-error" : ""}`}>
          <label htmlFor="orderBuyerProfileTrigger">Kupujący</label>
          <button
            className={`field-trigger-button ${validationErrors.buyerProfileId ? "field-control-error" : ""}`}
            disabled={isEditingLocked}
            id="orderBuyerProfileTrigger"
            onClick={() => setIsBuyerModalOpen(true)}
            type="button"
          >
            {selectedBuyerLabel}
          </button>
          {validationErrors.buyerProfileId ? (
            <span className="field-error">{validationErrors.buyerProfileId}</span>
          ) : null}
        </div>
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
          label="Data zamowienia"
          onValueChange={(value) => onUpdateField("orderedAt", value)}
          type="datetime-local"
          value={formState.orderedAt}
          disabled={isEditingLocked}
        />
        <Input
          error={validationErrors.paidAt}
          id="paidAt"
          label="Data platnosci"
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
        <label>Pozycje zamowienia</label>
        <div className="filters-stack">
          {formState.items.map((_, index) => (
            <div key={index} className="form-grid-2">
              <button
                className={`field-trigger-button ${validationErrors.items ? "field-control-error" : ""}`}
                onClick={() => {
                  setActiveCourseItemIndex(index);
                  setIsCourseModalOpen(true);
                }}
                type="button"
                disabled={isEditingLocked}
              >
                {selectedCourseLabelByIndex[index] ?? "Wybierz kurs"}
              </button>
              <div className="actions-row actions-row-end">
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
            <strong>{formatMoney(selectedOrder.subtotalAmount, selectedOrder.currency)}</strong>
          </div>
          <div className="summary-card">
            <span>Do zaplaty</span>
            <strong>{formatMoney(selectedOrder.totalAmount, selectedOrder.currency)}</strong>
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

      {isBuyerModalOpen ? (
        <OrderBuyerPickerModal
          buyers={buyers}
          isOpen={isBuyerModalOpen}
          onClose={() => setIsBuyerModalOpen(false)}
          onSelectBuyerId={(value) => onUpdateField("buyerProfileId", value)}
          selectedBuyerId={formState.buyerProfileId}
        />
      ) : null}

      {isCourseModalOpen && activeCourseItemIndex !== null ? (
        <OrderCoursePickerModal
          blockedCourseIds={blockedCourseIdsForActiveIndex}
          courses={courses}
          isOpen={isCourseModalOpen}
          onClose={() => {
            setIsCourseModalOpen(false);
            setActiveCourseItemIndex(null);
          }}
          onSelectCourseId={(value) => onUpdateItemField(activeCourseItemIndex, "courseId", value)}
          selectedCourseId={selectedCourseIdForActiveIndex}
        />
      ) : null}
    </div>
  );
}
