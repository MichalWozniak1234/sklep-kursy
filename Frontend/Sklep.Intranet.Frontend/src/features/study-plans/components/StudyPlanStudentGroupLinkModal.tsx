import { useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";

interface StudyPlanStudentGroupLinkModalProps {
  groups: StudentGroupListItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelectGroupId: (groupId: number) => void;
  selectedGroupId: number | null;
}

export default function StudyPlanStudentGroupLinkModal({
  groups,
  isOpen,
  onClose,
  onSelectGroupId,
  selectedGroupId,
}: StudyPlanStudentGroupLinkModalProps) {
  const [searchText, setSearchText] = useState("");

  const filteredGroups = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    if (!normalizedSearch) {
      return groups;
    }

    return groups.filter((group) =>
      `${group.code} ${group.name} ${group.studyPlanName ?? ""}`.toLowerCase().includes(normalizedSearch),
    );
  }, [groups, searchText]);

  const handleSelect = (groupId: number) => {
    onSelectGroupId(groupId);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Powiąż grupę studencką">
      <div className="course-filter-modal">
        <Input
          id="studyPlanGroupLinkModalSearch"
          label="Szukaj grupy"
          onValueChange={setSearchText}
          placeholder="Kod lub nazwa grupy"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredGroups.map((group) => (
            <button
              className={`course-filter-option${selectedGroupId === group.id ? " is-selected" : ""}`}
              key={group.id}
              onClick={() => handleSelect(group.id)}
              type="button"
            >
              <span className="course-filter-option-title">
                {group.code} — {group.name}
              </span>
              <span className="course-filter-option-meta">
                {group.studyPlanName ? `Plan: ${group.studyPlanName}` : "Bez przypisanego planu"}
              </span>
            </button>
          ))}

          {filteredGroups.length === 0 ? (
            <div className="empty-box">Brak grup pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
