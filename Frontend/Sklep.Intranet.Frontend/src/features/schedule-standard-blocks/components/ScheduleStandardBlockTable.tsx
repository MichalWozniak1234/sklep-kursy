import EntityTable from "@/components/common/EntityTable";
import { sortableColumn, textColumn } from "@/components/common/entityTableColumns";
import { minutesToTimeInputValue } from "@/features/schedule/utils/scheduleBlockHours";
import { formatBlockDurationMinutes } from "@/features/schedule-standard-blocks/mappers/scheduleStandardBlockMappers";
import type { ScheduleStandardBlock } from "@/features/schedule-standard-blocks/types/scheduleStandardBlock";
import type {
  ScheduleStandardBlockSortDirection,
  ScheduleStandardBlockSortKey,
} from "@/features/schedule-standard-blocks/types/scheduleStandardBlockForm";

interface ScheduleStandardBlockTableProps {
  blocks: ScheduleStandardBlock[];
  isLoading: boolean;
  onSelectBlock: (block: ScheduleStandardBlock) => void;
  onSortChange: (sortKey: ScheduleStandardBlockSortKey) => void;
  resetToFirstPageKey: number;
  selectedBlockId: number | null;
  sortDirection: ScheduleStandardBlockSortDirection;
  sortKey: ScheduleStandardBlockSortKey;
}

const tableColumns = [
  sortableColumn<ScheduleStandardBlock, ScheduleStandardBlockSortKey>("id", "Id", (item) => item.id),
  sortableColumn<ScheduleStandardBlock, ScheduleStandardBlockSortKey>(
    "sortOrder",
    "Kolejnosc",
    (item) => item.sortOrder
  ),
  sortableColumn<ScheduleStandardBlock, ScheduleStandardBlockSortKey>(
    "label",
    "Zakres",
    (item) => item.label
  ),
  sortableColumn<ScheduleStandardBlock, ScheduleStandardBlockSortKey>(
    "startTime",
    "Start",
    (item) => minutesToTimeInputValue(item.startMinutes)
  ),
  sortableColumn<ScheduleStandardBlock, ScheduleStandardBlockSortKey>(
    "endTime",
    "Koniec",
    (item) => minutesToTimeInputValue(item.endMinutes)
  ),
  textColumn<ScheduleStandardBlock, ScheduleStandardBlockSortKey>("duration", "Czas", (item) =>
    formatBlockDurationMinutes(item.startMinutes, item.endMinutes)
  ),
  textColumn<ScheduleStandardBlock, ScheduleStandardBlockSortKey>("isActive", "Aktywny", (item) =>
    item.isActive ? "Tak" : "Nie"
  ),
];

export default function ScheduleStandardBlockTable({
  blocks,
  isLoading,
  onSelectBlock,
  onSortChange,
  resetToFirstPageKey,
  selectedBlockId,
  sortDirection,
  sortKey,
}: ScheduleStandardBlockTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(block) => block.id}
      isLoading={isLoading}
      items={blocks}
      onSelectRow={onSelectBlock}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedBlockId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
