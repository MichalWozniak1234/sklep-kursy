import { useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";

interface CourseLecturerPickerModalProps {
  lecturers: LecturerPickerItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelectLecturerId: (value: string) => void;
  selectedLecturerId: string;
  allowClear?: boolean;
}

export default function CourseLecturerPickerModal({
  lecturers,
  isOpen,
  onClose,
  onSelectLecturerId,
  selectedLecturerId,
  allowClear = true,
}: CourseLecturerPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredLecturers = lecturers.filter((lecturer) =>
    lecturer.fullName.toLowerCase().includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectLecturerId(value);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz prowadzącego">
      <div className="course-filter-modal">
        <Input
          id="courseLecturerModalSearch"
          label="Szukaj prowadzącego"
          onValueChange={setSearchText}
          placeholder="Imię i nazwisko"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {allowClear ? (
            <button
              className={`course-filter-option${selectedLecturerId === "" ? " is-selected" : ""}`}
              onClick={() => handleSelect("")}
              type="button"
            >
              <span className="course-filter-option-title">Bez przypisania</span>
              <span className="course-filter-option-meta">Wyczyść prowadzącego dla tej pozycji</span>
            </button>
          ) : null}

          {filteredLecturers.map((lecturer) => (
            <button
              key={lecturer.id}
              className={`course-filter-option${
                selectedLecturerId === String(lecturer.id) ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(String(lecturer.id))}
              type="button"
            >
              <span className="course-filter-option-title">{lecturer.fullName}</span>
              <span className="course-filter-option-meta">Id: {lecturer.id}</span>
            </button>
          ))}

          {filteredLecturers.length === 0 ? (
            <div className="empty-box">Brak prowadzących pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

