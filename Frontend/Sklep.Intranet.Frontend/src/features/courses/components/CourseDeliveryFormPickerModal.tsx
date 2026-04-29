import { useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";

interface CourseDeliveryFormPickerModalProps {
  courseDeliveryForms: CourseDeliveryForm[];
  isOpen: boolean;
  onClose: () => void;
  onSelectCourseDeliveryFormId: (value: string) => void;
  selectedCourseDeliveryFormId: string;
}

export default function CourseDeliveryFormPickerModal({
  courseDeliveryForms,
  isOpen,
  onClose,
  onSelectCourseDeliveryFormId,
  selectedCourseDeliveryFormId,
}: CourseDeliveryFormPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredForms = courseDeliveryForms.filter((form) =>
    form.name.toLowerCase().includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectCourseDeliveryFormId(value);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz formę realizacji">
      <div className="course-filter-modal">
        <Input
          id="courseDeliveryFormModalSearch"
          label="Szukaj formy"
          onValueChange={setSearchText}
          placeholder="Nazwa formy realizacji"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredForms.map((form) => (
            <button
              key={form.id}
              className={`course-filter-option${
                selectedCourseDeliveryFormId === String(form.id) ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(String(form.id))}
              type="button"
            >
              <span className="course-filter-option-title">{form.name}</span>
              <span className="course-filter-option-meta">Id: {form.id}</span>
            </button>
          ))}

          {filteredForms.length === 0 ? (
            <div className="empty-box">Brak form pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

