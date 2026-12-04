import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { courseStatusOptions } from "@/features/courses/types/courseForm";
import type { Semester } from "@/features/semesters/types/semester";
import SubjectPickerModal from "@/features/subjects/components/SubjectPickerModal";
import type { SubjectListItem } from "@/features/subjects/types/subject";

interface CourseFiltersProps {
  activeFilter: string;
  isCreateDisabled?: boolean;
  isSyncDisabled?: boolean;
  onActiveFilterChange: (value: string) => void;
  onCreate: () => void;
  onRefresh: () => void;
  onSyncStatuses: () => void;
  onSearchTextChange: (value: string) => void;
  onSelectedSubjectIdChange: (value: string) => void;
  onSelectedSemesterIdChange: (value: string) => void;
  onSelectedStatusChange: (value: string) => void;
  searchText: string;
  selectedSubjectId: string;
  selectedSemesterId: string;
  selectedStatus: string;
  semesters: Semester[];
}

export default function CourseFilters({
  activeFilter,
  isCreateDisabled = false,
  isSyncDisabled = false,
  onActiveFilterChange,
  onCreate,
  onRefresh,
  onSyncStatuses,
  onSearchTextChange,
  onSelectedSubjectIdChange,
  onSelectedSemesterIdChange,
  onSelectedStatusChange,
  searchText,
  selectedSubjectId,
  selectedSemesterId,
  selectedStatus,
  semesters,
}: CourseFiltersProps) {
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectListItem | null>(null);
  const selectedSubjectLabel = useMemo(() => {
    if (!selectedSubjectId) {
      return "Wszystkie";
    }

    if (selectedSubject && String(selectedSubject.id) === selectedSubjectId) {
      return `${selectedSubject.code} - ${selectedSubject.title}`;
    }

    return "Wybrany przedmiot";
  }, [selectedSubject, selectedSubjectId]);

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-subjects">
          <Input
            containerClassName="field-wide"
            id="courseSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Od 3 znaków: kod, przedmiot, semestr, prowadzący..."
            value={searchText}
          />

          <div className="field">
            <label htmlFor="courseSubjectFilterTrigger">Przedmiot</label>
            <button
              className="field-trigger-button"
              id="courseSubjectFilterTrigger"
              onClick={() => setIsSubjectModalOpen(true)}
              type="button"
            >
              {selectedSubjectLabel}
            </button>
          </div>

          <Select
            id="courseSemesterFilter"
            label="Semestr"
            onValueChange={onSelectedSemesterIdChange}
            value={selectedSemesterId}
          >
            <option value="">Wszystkie</option>
            {semesters.map((semester) => (
              <option key={semester.id} value={semester.id}>
                {semester.name}
              </option>
            ))}
          </Select>

          <Select
            id="courseStatusFilter"
            label="Status"
            onValueChange={onSelectedStatusChange}
            value={selectedStatus}
          >
            <option value="">Wszystkie</option>
            {courseStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            id="courseActivityFilter"
            label="Aktywnosc"
            onValueChange={onActiveFilterChange}
            value={activeFilter}
          >
            <option value="">Wszystkie</option>
            <option value="true">Tylko aktywne</option>
            <option value="false">Tylko nieaktywne</option>
          </Select>
        </div>

        <div className="actions-row filters-actions-row">
          <Button onClick={onCreate} disabled={isCreateDisabled}>
            Dodaj
          </Button>
          <div className="filters-actions-group">
            <Button disabled={isSyncDisabled} onClick={onSyncStatuses}>
              {isSyncDisabled ? "Aktualizowanie..." : "Aktualizuj statusy"}
            </Button>
            <Button onClick={onRefresh}>Odswiez</Button>
          </div>
        </div>
      </div>
      {isSubjectModalOpen ? (
        <SubjectPickerModal
          allowClear
          clearLabel="Wszystkie przedmioty"
          clearMeta="Wyczysc filtr przedmiotu"
          isOpen={isSubjectModalOpen}
          onClose={() => setIsSubjectModalOpen(false)}
          onSelectSubject={(subject) => {
            setSelectedSubject(subject);
            onSelectedSubjectIdChange(subject ? String(subject.id) : "");
          }}
          selectedSubjectId={selectedSubjectId}
        />
      ) : null}
    </>
  );
}
