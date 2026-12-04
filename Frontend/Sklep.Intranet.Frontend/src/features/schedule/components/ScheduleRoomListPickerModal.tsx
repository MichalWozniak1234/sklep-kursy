import { useEffect, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { Room } from "@/features/rooms/types/room";

interface ScheduleRoomListPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (roomId: number) => void;
  rooms: Room[];
  selectedRoomId: number | null;
}

export default function ScheduleRoomListPickerModal({
  isOpen,
  onClose,
  onSelect,
  rooms,
  selectedRoomId,
}: ScheduleRoomListPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setSearchText("");
    }
  }, [isOpen]);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredRooms = rooms.filter((room) =>
    room.name.toLowerCase().includes(normalizedSearch)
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
      title="Wybierz sale"
    >
      <div className="course-filter-modal">
        <Input
          id="scheduleRoomListModalSearch"
          label="Szukaj sali"
          onValueChange={setSearchText}
          placeholder="Nazwa sali"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {filteredRooms.map((room) => (
            <button
              className={`course-filter-option${
                selectedRoomId === room.id ? " is-selected" : ""
              }`}
              key={room.id}
              onClick={() => {
                onSelect(room.id);
                onClose();
              }}
              type="button"
            >
              <span className="course-filter-option-title">{room.name}</span>
            </button>
          ))}

          {filteredRooms.length === 0 ? (
            <div className="empty-box">Brak sal pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
