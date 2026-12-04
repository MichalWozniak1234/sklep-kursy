import { useEffect, useMemo, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/common/Modal";
import { studentApi } from "@/features/students/api/studentApi";
import type { ScheduleStudentFilterOption } from "@/features/schedule/types/schedule";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

function studentLabel(student: ScheduleStudentFilterOption): string {
  return `${student.studentNumber} - ${student.fullName}`;
}

function toFilterOption(student: {
  id: number;
  studentNumber: string;
  fullName: string;
}): ScheduleStudentFilterOption {
  return {
    id: student.id,
    studentNumber: student.studentNumber,
    fullName: student.fullName,
  };
}

interface ScheduleStudentFilterModalProps {
  id: string;
  label: string;
  modalTitle: string;
  selectedValues: string[];
  selectedStudents: ScheduleStudentFilterOption[];
  onChange: (values: string[], selected: ScheduleStudentFilterOption[]) => void;
  placeholder?: string;
}

export default function ScheduleStudentFilterModal({
  id,
  label,
  modalTitle,
  selectedValues,
  selectedStudents,
  onChange,
  placeholder = "(wszyscy)",
}: ScheduleStudentFilterModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftValues, setDraftValues] = useState<string[]>(selectedValues);
  const [draftStudents, setDraftStudents] = useState<ScheduleStudentFilterOption[]>(selectedStudents);
  const [searchResults, setSearchResults] = useState<ScheduleStudentFilterOption[]>([]);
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
    setDraftStudents(selectedStudents);
    setSearchText("");
  }, [isOpen, selectedStudents, selectedValues, setSearchText]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void studentApi
      .getStudentPickerItems({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: serverSearch,
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setSearchResults(data.items.map(toFilterOption));
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch(() => {
        if (!cancelled) {
          setSearchResults(emptyPagedResult<ScheduleStudentFilterOption>().items);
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
  }, [isOpen, page, serverSearch]);

  const selectedSet = useMemo(() => new Set(draftValues), [draftValues]);

  const triggerLabel = useMemo(() => {
    if (selectedValues.length === 0) {
      return placeholder;
    }

    if (selectedValues.length === 1) {
      const selected = selectedStudents.find((student) => String(student.id) === selectedValues[0]);
      return selected ? studentLabel(selected) : placeholder;
    }

    return `Wybrano: ${selectedValues.length}`;
  }, [placeholder, selectedStudents, selectedValues]);

  const visibleOptions = useMemo(() => {
    const selected = draftStudents.filter((student) => selectedSet.has(String(student.id)));
    const matches = searchResults.filter((student) => !selectedSet.has(String(student.id)));
    return [...selected, ...matches];
  }, [draftStudents, searchResults, selectedSet]);

  const toggleValue = (student: ScheduleStudentFilterOption) => {
    const value = String(student.id);
    setDraftValues((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value]
    );
    setDraftStudents((current) => {
      if (current.some((item) => item.id === student.id)) {
        return current;
      }
      return [...current, student];
    });
  };

  const handleApply = () => {
    const selectedIds = new Set(draftValues);
    onChange(
      draftValues,
      draftStudents.filter((student) => selectedIds.has(String(student.id)))
    );
    setIsOpen(false);
  };

  const handleClear = () => {
    setDraftValues([]);
  };

  const handleSelectVisible = () => {
    setDraftValues((current) =>
      Array.from(new Set([...current, ...visibleOptions.map((student) => String(student.id))]))
    );
    setDraftStudents((current) => {
      const byId = new Map(current.map((student) => [student.id, student]));
      for (const student of visibleOptions) {
        byId.set(student.id, student);
      }
      return Array.from(byId.values());
    });
  };

  const emptyMessage = isLoading
    ? "Ładowanie..."
    : "Brak studentów pasujących do wyszukiwania.";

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
            label="Szukaj studenta"
            onValueChange={setSearchText}
            placeholder="Od 3 znaków: numer albumu, imię, nazwisko albo e-mail"
            value={searchText}
          />

          <div className="schedule-filter-modal-actions">
            <Button
              disabled={visibleOptions.length === 0}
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
            {visibleOptions.length === 0 ? (
              <div className="empty-box">{emptyMessage}</div>
            ) : (
              visibleOptions.map((student) => {
                const value = String(student.id);
                const isChecked = selectedSet.has(value);
                return (
                  <label
                    className={`schedule-filter-modal-option${isChecked ? " is-checked" : ""}`}
                    key={student.id}
                  >
                    <input
                      checked={isChecked}
                      onChange={() => toggleValue(student)}
                      type="checkbox"
                    />
                    <span>{studentLabel(student)}</span>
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
