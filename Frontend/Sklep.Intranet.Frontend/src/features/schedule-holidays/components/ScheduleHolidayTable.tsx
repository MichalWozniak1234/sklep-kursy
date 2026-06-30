import EntityTable from "@/components/common/EntityTable";
import { sortableColumn, textColumn } from "@/components/common/entityTableColumns";
import type { ScheduleHoliday } from "@/features/schedule-holidays/types/scheduleHoliday";
import type {
  ScheduleHolidaySortDirection,
  ScheduleHolidaySortKey,
} from "@/features/schedule-holidays/types/scheduleHolidayForm";

interface ScheduleHolidayTableProps {
  scheduleHolidays: ScheduleHoliday[];
  isLoading: boolean;
  onSelectScheduleHoliday: (holiday: ScheduleHoliday) => void;
  onSortChange: (sortKey: ScheduleHolidaySortKey) => void;
  resetToFirstPageKey: number;
  selectedScheduleHolidayId: number | null;
  sortDirection: ScheduleHolidaySortDirection;
  sortKey: ScheduleHolidaySortKey;
}

const tableColumns = [
  sortableColumn<ScheduleHoliday, ScheduleHolidaySortKey>("id", "Id", (item) => item.id),
  sortableColumn<ScheduleHoliday, ScheduleHolidaySortKey>("date", "Data", (item) =>
    item.date.length >= 10 ? item.date.slice(0, 10) : item.date
  ),
  sortableColumn<ScheduleHoliday, ScheduleHolidaySortKey>("name", "Nazwa", (item) => item.name),
  textColumn<ScheduleHoliday, ScheduleHolidaySortKey>("isActive", "Aktywny", (item) =>
    item.isActive ? "Tak" : "Nie"
  ),
];

export default function ScheduleHolidayTable({
  scheduleHolidays,
  isLoading,
  onSelectScheduleHoliday,
  onSortChange,
  resetToFirstPageKey,
  selectedScheduleHolidayId,
  sortDirection,
  sortKey,
}: ScheduleHolidayTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(holiday) => holiday.id}
      isLoading={isLoading}
      items={scheduleHolidays}
      onSelectRow={onSelectScheduleHoliday}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedScheduleHolidayId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
