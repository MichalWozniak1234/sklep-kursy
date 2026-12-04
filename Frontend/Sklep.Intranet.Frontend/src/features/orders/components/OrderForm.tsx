import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import {
  formatCourseOptionLabel,
  type CoursePickerItem,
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
  formState: OrderFormState;
  isCreating: boolean;
  canEnableEditMode: boolean;
  hasLockedEnrollments: boolean;
  hasPayments: boolean;
  isEditModeEnabled: boolean;
  isReadOnly: boolean;
  isSaving: boolean;
  isUpdatingStatus: boolean;
  onAddItem: () => void;
  onCancel: () => void;
  onDelete: () => void;
  onEnableEditMode: () => void;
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
  canEnableEditMode,
  formState,
  hasLockedEnrollments,
  hasPayments,
  isCreating,
  isEditModeEnabled,
  isReadOnly,
  isSaving,
  isUpdatingStatus,
  onAddItem,
  onCancel,
  onDelete,
  onEnableEditMode,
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
  const [pickedBuyer, setPickedBuyer] = useState<BuyerPickerItem | null>(null);
  const [pickedCourses, setPickedCourses] = useState<Record<string, CoursePickerItem>>({});
  const buyerProfileId = Number(formState.buyerProfileId);
  const hasBuyer = Number.isInteger(buyerProfileId) && buyerProfileId > 0;
  const selectedBuyerLabel = useMemo(() => {
    if (!formState.buyerProfileId) {
      return "Wybierz kupującego";
    }

    if (pickedBuyer && String(pickedBuyer.id) === formState.buyerProfileId) {
      return pickedBuyer.fullName;
    }

    if (selectedOrder && String(selectedOrder.buyerProfileId) === formState.buyerProfileId) {
      return selectedOrder.buyerFullName;
    }

    return "Wybrany kupujący";
  }, [formState.buyerProfileId, pickedBuyer, selectedOrder]);

  const selectedCourseLabelByIndex = useMemo(() => {
    return formState.items.map((item) => {
      if (!item.courseId) {
        return "Wybierz kurs";
      }

      const picked = pickedCourses[item.courseId];
      if (picked) {
        return formatCourseOptionLabel(picked);
      }

      const fromOrder = selectedOrder?.items.find(
        (orderItem) => String(orderItem.courseId) === item.courseId
      );
      if (fromOrder) {
        return `${fromOrder.courseTitle} (${fromOrder.courseCode})`;
      }

      return "Wybrany kurs";
    });
  }, [formState.items, pickedCourses, selectedOrder]);

  const selectedCourseIdForActiveIndex =
    activeCourseItemIndex === null ? "" : formState.items[activeCourseItemIndex]?.courseId ?? "";
  const blockedCourseIdsForActiveIndex = useMemo(() => {
    if (activeCourseItemIndex === null) {
      return [];
    }

    return Array.from(
      new Set(
        formState.items
          .filter((_, index) => index !== activeCourseItemIndex)
          .map((item) => Number(item.courseId))
          .filter((courseId) => !Number.isNaN(courseId) && courseId > 0)
      )
    );
  }, [activeCourseItemIndex, formState.items]);
  const summary = useMemo(() => {
    const normalizedCurrency = formState.currency.trim().toUpperCase() || "PLN";
    const parsedDiscountAmount = Number(formState.discountAmount);
    const discountAmount = Number.isFinite(parsedDiscountAmount) ? parsedDiscountAmount : 0;
    const resolvedItems = formState.items.map((item) => {
      const picked = pickedCourses[item.courseId] ?? null;
      const fromOrder = selectedOrder?.items.find(
        (orderItem) => String(orderItem.courseId) === item.courseId
      );
      const lineTotal = picked?.price ?? fromOrder?.unitPrice ?? 0;
      return {
        course: picked ?? fromOrder ?? null,
        lineTotal,
      };
    });
    const subtotalAmount = resolvedItems.reduce((total, item) => total + item.lineTotal, 0);
    const totalAmount = subtotalAmount - discountAmount;
    const incompleteItemsCount = resolvedItems.filter((item) => item.course === null).length;

    return {
      currency: normalizedCurrency,
      discountAmount,
      hasIncompleteItems: incompleteItemsCount > 0,
      incompleteItemsCount,
      itemsCount: formState.items.length,
      subtotalAmount,
      totalAmount,
    };
  }, [formState.currency, formState.discountAmount, formState.items, pickedCourses, selectedOrder]);

  if (!selectedOrder && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  const canEditItems = isCreating || isEditModeEnabled;
  const hasNoItems = formState.items.length === 0;

  return (
    <div className="details-form">
      {isReadOnly ? (
        <div className="order-edit-lock-banner">
          <div>
            <strong>Edycja zamowienia jest zablokowana.</strong>
            {/* <span>Wlacz edycje, aby zmienic dane lub pozycje zamowienia.</span> */}
          </div>
          {canEnableEditMode ? (
            <Button onClick={onEnableEditMode}>Włącz edycję</Button>
          ) : null}
        </div>
      ) : null}

      {isEditModeEnabled ? (
        <div className="order-edit-mode-banner">
          <strong>Tryb edycji administratora jest aktywny.</strong>
          <span>
            {hasPayments
              ? "Mozesz zapisac zmiany mimo platnosci, ale pozycje z aktywnymi zapisami pozostaja zablokowane."
              : "Mozesz zapisac zmiany zamowienia. Pozycje z aktywnymi zapisami pozostaja zablokowane."}
          </span>
        </div>
      ) : null}

      {hasLockedEnrollments ? (
        <div className="empty-box">
          Co najmniej jedna pozycja ma aktywne zapisy. Takiej pozycji nie mozna usunac ani podmienic kursu.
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
            disabled={isReadOnly}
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
          disabled={isReadOnly}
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
          disabled={isReadOnly}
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
          disabled={isReadOnly}
        />
        <Input
          error={validationErrors.paidAt}
          id="paidAt"
          label="Data platnosci"
          onValueChange={(value) => onUpdateField("paidAt", value)}
          type="datetime-local"
          value={formState.paidAt}
          disabled={isReadOnly}
        />
      </div>

      <Input
        error={validationErrors.discountAmount}
        id="discountAmount"
        inputMode="decimal"
        label="Rabat"
        onValueChange={(value) => onUpdateField("discountAmount", value)}
        suffix="PLN"
        value={formState.discountAmount}
        disabled={isReadOnly}
      />

      <div className={`field ${validationErrors.items ? "field-has-error" : ""}`}>
        <label>Pozycje zamowienia</label>
        <div className="filters-stack">
          {formState.items.map((item, index) => {
            const itemHasEnrollments = item.enrollmentCount > 0;
            const itemEditLocked = !canEditItems || itemHasEnrollments;

            return (
              <div key={item.sourceOrderItemId ?? `new-${index}`} className="order-item-editor">
                <div className="order-item-editor-main">
                  <button
                    className={`field-trigger-button ${validationErrors.items ? "field-control-error" : ""}`}
                    onClick={() => {
                      if (!hasBuyer) {
                        return;
                      }

                      setActiveCourseItemIndex(index);
                      setIsCourseModalOpen(true);
                    }}
                    type="button"
                    disabled={itemEditLocked || !hasBuyer}
                  >
                    {selectedCourseLabelByIndex[index] ?? "Wybierz kurs"}
                  </button>
                  {/* <span className="order-item-editor-hint">
                    {itemHasEnrollments
                      ? "Pozycja ma aktywne zapisy i nie moze byc zmieniona."
                      : "Kliknij nazwe kursu albo uzyj przycisku Zmien kurs."}
                  </span> */}
                </div>
                <div className="actions-row actions-row-end order-item-editor-actions">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setActiveCourseItemIndex(index);
                      setIsCourseModalOpen(true);
                    }}
                    disabled={itemEditLocked}
                  >
                    Zmien kurs
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => onRemoveItem(index)}
                    disabled={itemEditLocked}
                  >
                    Usun
                  </Button>
                </div>
              </div>
            );
          })}
          {hasNoItems ? <div className="empty-box">Brak pozycji. Dodaj kurs do zamowienia.</div> : null}
          <div className="actions-row actions-row-end">
            <Button onClick={onAddItem} disabled={!canEditItems || !formState.buyerProfileId}>
              Dodaj pozycje
            </Button>
          </div>
        </div>
        {validationErrors.items ? <span className="field-error">{validationErrors.items}</span> : null}
      </div>

      <div className="summary-grid">
        <div className="summary-card">
          <span>Pozycje</span>
          <strong>{summary.itemsCount}</strong>
        </div>
        <div className="summary-card">
          <span>Suma</span>
          <strong>{formatMoney(summary.subtotalAmount, summary.currency)}</strong>
        </div>
        <div className="summary-card">
          <span>Rabat</span>
          <strong>{formatMoney(summary.discountAmount, summary.currency)}</strong>
        </div>
        <div className="summary-card">
          <span>Do zaplaty</span>
          <strong>{formatMoney(summary.totalAmount, summary.currency)}</strong>
        </div>
      </div>
      {summary.hasIncompleteItems ? (
        <div className="empty-box">
          {summary.incompleteItemsCount === 1
            ? "Jedna pozycja nie ma jeszcze wybranego kursu, wiec podsumowanie nie jest kompletne."
            : `${summary.incompleteItemsCount} pozycje nie maja jeszcze wybranego kursu, wiec podsumowanie nie jest kompletne.`}
        </div>
      ) : null}
      {summary.totalAmount < 0 ? (
        <div className="empty-box">
          Rabat jest obecnie wiekszy niz suma pozycji. Takiego zamowienia nie da sie zapisac.
        </div>
      ) : null}

      <div className="actions-row">
        <Button
          variant="success"
          onClick={onSave}
          disabled={isSaving || isReadOnly}
        >
          {isSaving ? "Zapisywanie..." : "Zapisz dane"}
        </Button>
        <Button
          onClick={onUpdateStatus}
          disabled={isUpdatingStatus || formState.id === null || isReadOnly}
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
            disabled={isSaving || isUpdatingStatus || isReadOnly}
          >
            Usun
          </Button>
        ) : null}
      </div>

      {isBuyerModalOpen ? (
        <OrderBuyerPickerModal
          isOpen={isBuyerModalOpen}
          onClose={() => setIsBuyerModalOpen(false)}
          onSelectBuyer={(buyer) => {
            setPickedBuyer(buyer);
            onUpdateField("buyerProfileId", buyer ? String(buyer.id) : "");
          }}
          selectedBuyerId={formState.buyerProfileId}
        />
      ) : null}

      {isCourseModalOpen && activeCourseItemIndex !== null && hasBuyer ? (
        <OrderCoursePickerModal
          blockedCourseIds={blockedCourseIdsForActiveIndex}
          buyerProfileId={buyerProfileId}
          excludedOrderId={formState.id ?? undefined}
          isOpen={isCourseModalOpen}
          onClose={() => {
            setIsCourseModalOpen(false);
            setActiveCourseItemIndex(null);
          }}
          onSelectCourse={(course) => {
            setPickedCourses((current) => ({
              ...current,
              [String(course.id)]: course,
            }));
            onUpdateItemField(activeCourseItemIndex, "courseId", String(course.id));
          }}
          selectedCourseId={selectedCourseIdForActiveIndex}
        />
      ) : null}
    </div>
  );
}
