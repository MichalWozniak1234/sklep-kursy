import { useEffect, useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";

interface CourseStudentGroupPickerModalProps {
  isOpen: boolean;
  onApply: (studentGroupIds: string[]) => void;
  onClose: () => void;
  selectedStudentGroupIds: string[];
  studentGroups: StudentGroupListItem[];
}

export default function CourseStudentGroupPickerModal({
  isOpen,
  onApply,
  onClose,
  selectedStudentGroupIds,
  studentGroups,
}: CourseStudentGroupPickerModalProps) {
  const [searchText, setSearchText] = useState("");
  const [draftSelectedIds, setDraftSelectedIds] = useState<string[]>(selectedStudentGroupIds);

  useEffect(() => {
    if (isOpen) {
      setDraftSelectedIds(selectedStudentGroupIds);
      setSearchText("");
    }
  }, [isOpen, selectedStudentGroupIds]);

  const selectedSet = useMemo(() => new Set(draftSelectedIds), [draftSelectedIds]);
  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredStudentGroups = studentGroups.filter((group) =>
    `${group.code} ${group.name}`.toLowerCase().includes(normalizedSearch)
  );

  const toggleStudentGroup = (studentGroupId: string) => {
    setDraftSelectedIds((current) =>
      current.includes(studentGroupId)
        ? current.filter((id) => id !== studentGroupId)
        : [...current, studentGroupId]
    );
  };

  const handleApply = () => {
    onApply(draftSelectedIds);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz grupy studentow">
      <div className="course-filter-modal">
        <Input
          id="courseStudentGroupModalSearch"
          label="Szukaj grupy"
          onValueChange={setSearchText}
          placeholder="Kod albo nazwa grupy"
          value={searchText}
        />

        <div className="actions-row">
          <Button
            variant="secondary"
            onClick={() => setDraftSelectedIds(studentGroups.map((group) => String(group.id)))}
            disabled={studentGroups.length === 0 || draftSelectedIds.length === studentGroups.length}
          >
            Wybierz wszystkie
          </Button>
          <Button
            variant="secondary"
            onClick={() => setDraftSelectedIds([])}
            disabled={draftSelectedIds.length === 0}
          >
            Wyczysc
          </Button>
        </div>

        <div className="course-filter-modal-list">
          {filteredStudentGroups.map((group) => {
            const id = String(group.id);
            const isSelected = selectedSet.has(id);

            return (
              <button
                key={group.id}
                className={`course-filter-option${isSelected ? " is-selected" : ""}`}
                onClick={() => toggleStudentGroup(id)}
                type="button"
              >
                <span className="course-filter-option-title">{group.code}</span>
                <span className="course-filter-option-meta">{group.name}</span>
              </button>
            );
          })}

          {filteredStudentGroups.length === 0 ? (
            <div className="empty-box">Brak grup studentow pasujacych do wyszukiwania.</div>
          ) : null}
        </div>

        <div className="actions-row">
          <Button variant="success" onClick={handleApply}>
            Zastosuj wybor
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Anuluj
          </Button>
        </div>
      </div>
    </Modal>
  );
}
