import { useEffect, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { LecturerListItem } from "@/features/lecturers/types/lecturer";

interface ScheduleLecturerPickerModalProps {
  isOpen: boolean;
  lecturers: LecturerListItem[];
  onClose: () => void;
  onSelect: (lecturerId: number) => void;
  selectedLecturerId: number | null;
}

export default function ScheduleLecturerPickerModal({
  isOpen,
  lecturers,
  onClose,
  onSelect,
  selectedLecturerId,
}: ScheduleLecturerPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setSearchText("");
    }
  }, [isOpen]);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredLecturers = lecturers.filter((lecturer) =>
    lecturer.fullName.toLowerCase().includes(normalizedSearch)
  );

  if (!isOpen) {
    return null;
  }

  return (
    <Modal
      dialogClassName="modal-dialog--schedule-picker"
      isOpen={isOpen}
      nested
      onClose={onClose}
      title="Wybierz prowadzacego"
    >
      <div className="course-filter-modal">
        <Input
          id="scheduleLecturerModalSearch"
          label="Szukaj prowadzacego"
          onValueChange={setSearchText}
          placeholder="Imie i nazwisko"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredLecturers.map((lecturer) => (
            <button
              className={`course-filter-option${
                selectedLecturerId === lecturer.id ? " is-selected" : ""
              }`}
              key={lecturer.id}
              onClick={() => {
                onSelect(lecturer.id);
                onClose();
              }}
              type="button"
            >
              <span className="course-filter-option-title">{lecturer.fullName}</span>
            </button>
          ))}

          {filteredLecturers.length === 0 ? (
            <div className="empty-box">Brak prowadzacych pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
