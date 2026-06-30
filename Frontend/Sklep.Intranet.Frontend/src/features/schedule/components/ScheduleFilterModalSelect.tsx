import { useEffect, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/common/Modal";
import type { MultiSelectOption } from "@/components/ui/MultiSelect";

interface ScheduleFilterModalSelectProps {
  id: string;
  label: string;
  modalTitle: string;
  options: MultiSelectOption[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  emptyMessage?: string;
  searchPlaceholder?: string;
}

export default function ScheduleFilterModalSelect({
  id,
  label,
  modalTitle,
  options,
  selectedValues,
  onChange,
  placeholder = "(wszystkie)",
  emptyMessage = "Brak opcji",
  searchPlaceholder = "Szukaj...",
}: ScheduleFilterModalSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftValues, setDraftValues] = useState<string[]>(selectedValues);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (isOpen) {
      setDraftValues(selectedValues);
      setSearchText("");
    }
  }, [isOpen, selectedValues]);

  const selectedSet = useMemo(() => new Set(draftValues), [draftValues]);

  const triggerLabel = useMemo(() => {
    if (selectedValues.length === 0) {
      return placeholder;
    }

    if (selectedValues.length === 1) {
      return options.find((option) => option.value === selectedValues[0])?.label ?? placeholder;
    }

    return `Wybrano: ${selectedValues.length}`;
  }, [options, placeholder, selectedValues]);

  const filteredOptions = useMemo(() => {
    const query = searchText.trim().toLocaleLowerCase("pl-PL");
    if (!query) {
      return options;
    }

    return options.filter((option) => option.label.toLocaleLowerCase("pl-PL").includes(query));
  }, [options, searchText]);

  const toggleValue = (value: string) => {
    setDraftValues((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  };

  const handleApply = () => {
    onChange(draftValues);
    setIsOpen(false);
  };

  const handleClear = () => {
    setDraftValues([]);
  };

  const handleSelectVisible = () => {
    const visibleValues = filteredOptions.map((option) => option.value);
    setDraftValues((current) => Array.from(new Set([...current, ...visibleValues])));
  };

  return (
    <div className="field schedule-filter-modal-field">
      <label htmlFor={`${id}Trigger`}>{label}</label>
      <button
        className="field-trigger-button schedule-filter-modal-trigger"
        id={`${id}Trigger`}
        onClick={() => setIsOpen(true)}
        type="button"
      >
        <span>{triggerLabel}</span>
        <span aria-hidden="true">...</span>
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={modalTitle}>
        <div className="schedule-filter-modal">
          <Input
            id={`${id}Search`}
            label="Szukaj"
            onValueChange={setSearchText}
            placeholder={searchPlaceholder}
            value={searchText}
          />

          <div className="schedule-filter-modal-actions">
            <Button
              disabled={filteredOptions.length === 0}
              onClick={handleSelectVisible}
              type="button"
              variant="secondary"
            >
              Zaznacz widoczne
            </Button>
            <Button
              disabled={draftValues.length === 0}
              onClick={handleClear}
              type="button"
              variant="secondary"
            >
              Wyczysc
            </Button>
          </div>

          <div className="schedule-filter-modal-list">
            {filteredOptions.length === 0 ? (
              <div className="empty-box">{emptyMessage}</div>
            ) : (
              filteredOptions.map((option) => {
                const isChecked = selectedSet.has(option.value);
                return (
                  <label
                    className={`schedule-filter-modal-option${
                      isChecked ? " is-checked" : ""
                    }`}
                    key={option.value}
                  >
                    <input
                      checked={isChecked}
                      onChange={() => toggleValue(option.value)}
                      type="checkbox"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })
            )}
          </div>

          <div className="editor-footer-actions">
            <Button onClick={() => setIsOpen(false)} type="button" variant="secondary">
              Anuluj
            </Button>
            <Button onClick={handleApply} type="button" variant="primary">
              Zastosuj
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
