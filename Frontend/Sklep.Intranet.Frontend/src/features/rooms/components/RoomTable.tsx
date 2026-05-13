import EntityTable from "@/components/common/EntityTable";
import { sortableColumn, textColumn } from "@/components/common/entityTableColumns";
import type { Room } from "@/features/rooms/types/room";
import type { RoomSortDirection, RoomSortKey } from "@/features/rooms/types/roomForm";

interface RoomTableProps {
  rooms: Room[];
  isLoading: boolean;
  onSelectRoom: (room: Room) => void;
  onSortChange: (sortKey: RoomSortKey) => void;
  resetToFirstPageKey: number;
  selectedRoomId: number | null;
  sortDirection: RoomSortDirection;
  sortKey: RoomSortKey;
}

function yesNo(value: boolean) {
  return value ? "Tak" : "Nie";
}

const tableColumns = [
  sortableColumn<Room, RoomSortKey>("id", "Id", (item) => item.id),
  sortableColumn<Room, RoomSortKey>("name", "Nazwa", (item) => item.name),
  sortableColumn<Room, RoomSortKey>("capacity", "Pojemnosc", (item) => item.capacity),
  textColumn<Room, RoomSortKey>("isOnline", "Online", (item) => yesNo(item.isOnline)),
  textColumn<Room, RoomSortKey>("isComputerRoom", "Sala komp.", (item) => yesNo(item.isComputerRoom)),
  textColumn<Room, RoomSortKey>(
    "allowsConcurrent",
    "Wspolbiezne",
    (item) => yesNo(item.allowsConcurrentMeetings)
  ),
  textColumn<Room, RoomSortKey>("isActive", "Aktywna", (item) => yesNo(item.isActive)),
  sortableColumn<Room, RoomSortKey>("sortOrder", "Kolejnosc", (item) => item.sortOrder),
];

export default function RoomTable({
  rooms,
  isLoading,
  onSelectRoom,
  onSortChange,
  resetToFirstPageKey,
  selectedRoomId,
  sortDirection,
  sortKey,
}: RoomTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(room) => room.id}
      isLoading={isLoading}
      items={rooms}
      onSelectRow={onSelectRoom}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedRoomId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
