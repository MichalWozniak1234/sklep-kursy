import { useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { CourseGroupMemberPickerItem } from "@/features/course-groups/types/courseGroup";

interface CourseGroupMemberPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMemberKey: (memberKey: string) => void;
  selectedMemberKey: string;
  members: CourseGroupMemberPickerItem[];
}

export default function CourseGroupMemberPickerModal({
  isOpen,
  onClose,
  onSelectMemberKey,
  selectedMemberKey,
  members,
}: CourseGroupMemberPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    if (!normalizedSearch) {
      return members;
    }

    return members.filter((member) =>
      `${member.studentNumber} ${member.studentFullName} ${member.studentEmail}`
        .toLowerCase()
        .includes(normalizedSearch)
    );
  }, [searchText, members]);

  const getMemberKey = (member: CourseGroupMemberPickerItem) =>
    member.studentProfileId !== null ? `student:${member.studentProfileId}` : `user:${member.userId}`;

  const handleSelect = (member: CourseGroupMemberPickerItem) => {
    onSelectMemberKey(getMemberKey(member));
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz czlonka kursu">
      <div className="course-filter-modal">
        <Input
          id="courseGroupMemberModalSearch"
          label="Szukaj osoby"
          onValueChange={setSearchText}
          placeholder="Imie, nazwisko albo e-mail"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredUsers.map((user) => {
            const memberKey = getMemberKey(user);

            return (
            <button
              key={memberKey}
              className={`course-filter-option${
                selectedMemberKey === memberKey ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(user)}
              type="button"
            >
              <span className="course-filter-option-title">
                {user.studentFullName || user.studentEmail || user.userId}
              </span>
              <span className="course-filter-option-meta">
                {[user.source === "Student" ? "Student" : "Klient", user.studentNumber, user.studentEmail || user.userId]
                  .filter(Boolean)
                  .join(" | ")}
                {user.hasEnrollmentForCourse ? " | zapis" : " | brak zapisu"}
              </span>
            </button>
          )})}

          {filteredUsers.length === 0 ? (
            <div className="empty-box">Brak osob pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
