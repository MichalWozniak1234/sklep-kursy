import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface SpecializationOption {
  id: number;
  name: string;
}

interface StudyPlanSpecializationPickerModalProps {
  isOpen: boolean;
  onApply: (specializationIds: string[]) => void;
  onClose: () => void;
  selectedSpecializationIds: string[];
  specializations: SpecializationOption[];
}

export default function StudyPlanSpecializationPickerModal({
  isOpen,
  onApply,
  onClose,
  selectedSpecializationIds,
  specializations,
}: StudyPlanSpecializationPickerModalProps) {
  const [searchText, setSearchText] = useState("");
  const [draftSelectedIds, setDraftSelectedIds] = useState<string[]>(selectedSpecializationIds);

  useEffect(() => {
    if (isOpen) {
      setDraftSelectedIds(selectedSpecializationIds);
      setSearchText("");
    }
  }, [isOpen, selectedSpecializationIds]);

  const selectedSet = useMemo(() => new Set(draftSelectedIds), [draftSelectedIds]);
  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredSpecializations = specializations.filter((item) =>
    item.name.toLowerCase().includes(normalizedSearch),
  );

  const toggleSpecialization = (specializationId: string) => {
    setDraftSelectedIds((current) =>
      current.includes(specializationId)
        ? current.filter((id) => id !== specializationId)
        : [...current, specializationId],
    );
  };

  const handleApply = () => {
    onApply(draftSelectedIds);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz specjalności">
      <div className="course-filter-modal">
        <Input
          id="studyPlanSpecializationModalSearch"
          label="Szukaj specjalności"
          onValueChange={setSearchText}
          placeholder="Nazwa specjalności"
          value={searchText}
        />

        <div className="actions-row">
          <Button
            disabled={specializations.length === 0 || draftSelectedIds.length === specializations.length}
            onClick={() => setDraftSelectedIds(specializations.map((item) => String(item.id)))}
            variant="secondary"
          >
            Wybierz wszystkie
          </Button>
          <Button disabled={draftSelectedIds.length === 0} onClick={() => setDraftSelectedIds([])} variant="secondary">
            Wyczyść
          </Button>
        </div>

        <div className="course-filter-modal-list">
          {filteredSpecializations.map((item) => {
            const id = String(item.id);
            const isSelected = selectedSet.has(id);

            return (
              <button
                className={`course-filter-option${isSelected ? " is-selected" : ""}`}
                key={item.id}
                onClick={() => toggleSpecialization(id)}
                type="button"
              >
                <span className="course-filter-option-title">{item.name}</span>
                <span className="course-filter-option-meta">Id: {item.id}</span>
              </button>
            );
          })}

          {filteredSpecializations.length === 0 ? (
            <div className="empty-box">Brak specjalności pasujących do wyszukiwania.</div>
          ) : null}
        </div>

        <div className="actions-row">
          <Button onClick={handleApply} variant="success">
            Zastosuj wybór
          </Button>
          <Button onClick={onClose} variant="secondary">
            Anuluj
          </Button>
        </div>
      </div>
    </Modal>
  );
}
