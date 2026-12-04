import { useEffect, useMemo, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/common/Modal";
import type { ScheduleFilterOption } from "@/features/schedule/types/schedule";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { emptyPagedResult, toServerSearch, type PagedResult } from "@/types/paging";

interface SchedulePagedFilterModalProps {
  id: string;
  label: string;
  modalTitle: string;
  selectedValues: string[];
  selectedItems: ScheduleFilterOption[];
  onChange: (values: string[], selected: ScheduleFilterOption[]) => void;
  placeholder?: string;
  searchPlaceholder: string;
  emptyWithoutSearch?: string;
  fetchPage: (args: { page: number; search?: string }) => Promise<PagedResult<ScheduleFilterOption>>;
}

export default function SchedulePagedFilterModal({
  id,
  label,
  modalTitle,
  selectedValues,
  selectedItems,
  onChange,
  placeholder = "(wszystkie)",
  searchPlaceholder,
  emptyWithoutSearch,
  fetchPage,
}: SchedulePagedFilterModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftValues, setDraftValues] = useState<string[]>(selectedValues);
  const [draftItems, setDraftItems] = useState<ScheduleFilterOption[]>(selectedItems);
  const [searchResults, setSearchResults] = useState<ScheduleFilterOption[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const serverSearch = toServerSearch(debouncedSearch);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setDraftValues(selectedValues);
    setDraftItems(selectedItems);
    setSearchText("");
  }, [isOpen, selectedItems, selectedValues, setSearchText]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void fetchPage({ page, search: serverSearch })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setSearchResults(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch(() => {
        if (!cancelled) {
          setSearchResults(emptyPagedResult<ScheduleFilterOption>().items);
          setTotalCount(0);
          setTotalPages(0);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchPage, isOpen, page, serverSearch]);

  const selectedSet = useMemo(() => new Set(draftValues), [draftValues]);

  const triggerLabel = useMemo(() => {
    if (selectedValues.length === 0) {
      return placeholder;
    }

    if (selectedValues.length === 1) {
      const selected = selectedItems.find((item) => String(item.id) === selectedValues[0]);
      return selected?.label ?? placeholder;
    }

    return `Wybrano: ${selectedValues.length}`;
  }, [placeholder, selectedItems, selectedValues]);

  const visibleOptions = useMemo(() => {
    const selected = draftItems.filter((item) => selectedSet.has(String(item.id)));
    const matches = searchResults.filter((item) => !selectedSet.has(String(item.id)));
    return [...selected, ...matches];
  }, [draftItems, searchResults, selectedSet]);

  const toggleValue = (item: ScheduleFilterOption) => {
    const value = String(item.id);
    setDraftValues((current) =>
      current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value],
    );
    setDraftItems((current) => {
      if (current.some((entry) => entry.id === item.id)) {
        return current;
      }
      return [...current, item];
    });
  };

  const handleApply = () => {
    const selectedIds = new Set(draftValues);
    onChange(
      draftValues,
      draftItems.filter((item) => selectedIds.has(String(item.id))),
    );
    setIsOpen(false);
  };

  const emptyMessage = isLoading
    ? "Ładowanie..."
    : visibleOptions.length === 0 && emptyWithoutSearch && !serverSearch
      ? emptyWithoutSearch
      : "Brak pozycji pasujących do wyszukiwania.";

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
              disabled={draftValues.length === 0}
              onClick={() => setDraftValues([])}
              type="button"
              variant="secondary"
            >
              Wyczysc
            </Button>
          </div>

          <div className="schedule-filter-modal-list">
            {visibleOptions.length === 0 ? (
              <div className="empty-box">{emptyMessage}</div>
            ) : (
              visibleOptions.map((item) => {
                const value = String(item.id);
                const isChecked = selectedSet.has(value);
                return (
                  <label
                    className={`schedule-filter-modal-option${isChecked ? " is-checked" : ""}`}
                    key={item.id}
                  >
                    <input
                      checked={isChecked}
                      onChange={() => toggleValue(item)}
                      type="checkbox"
                    />
                    <span>{item.label}</span>
                  </label>
                );
              })
            )}
          </div>

          <PickerPagination
            currentPage={page}
            onPageChange={setPage}
            totalCount={totalCount}
            totalPages={totalPages}
          />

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
