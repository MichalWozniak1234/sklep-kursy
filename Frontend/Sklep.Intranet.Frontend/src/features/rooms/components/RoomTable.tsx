import EntityTable from "@/components/common/EntityTable";
import { sortableColumn, textColumn } from "@/components/common/entityTableColumns";
import type { Room } from "@/features/rooms/types/room";
import type { RoomSortDirection, RoomSortKey } from "@/features/rooms/types/roomForm";

interface RoomTableProps {
  rooms: Room[];
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectRoom: (room: Room) => void;
  onSortChange: (sortKey: RoomSortKey) => void;
  page: number;
  selectedRoomId: number | null;
  sortDirection: RoomSortDirection;
  sortKey: RoomSortKey;
  totalCount: number;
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
  onPageChange,
  onSelectRoom,
  onSortChange,
  page,
  selectedRoomId,
  sortDirection,
  sortKey,
  totalCount,
}: RoomTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(room) => room.id}
      isLoading={isLoading}
      items={rooms}
      onSelectRow={onSelectRoom}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedRoomId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
