import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import type {
  StudentGroupSortDirection,
  StudentGroupSortKey,
} from "@/features/student-groups/types/studentGroupForm";

interface StudentGroupTableProps {
  groups: StudentGroupListItem[];
  isLoading: boolean;
  onSelectGroup: (group: StudentGroupListItem) => void;
  onSortChange: (sortKey: StudentGroupSortKey) => void;
  resetToFirstPageKey: number;
  selectedGroupId: number | null;
  sortDirection: StudentGroupSortDirection;
  sortKey: StudentGroupSortKey;
}

const columns = [
  sortableColumn<StudentGroupListItem, StudentGroupSortKey>("id", "Id", (group) => group.id),
  sortableColumn<StudentGroupListItem, StudentGroupSortKey>("code", "Kod", (group) => group.code),
  sortableColumn<StudentGroupListItem, StudentGroupSortKey>("name", "Nazwa", (group) => group.name),
  sortableColumn<StudentGroupListItem, StudentGroupSortKey>(
    "currentSemesterNumber",
    "Semestr",
    (group) => group.currentSemesterNumber ?? "-"
  ),
  sortableColumn<StudentGroupListItem, StudentGroupSortKey>(
    "activeMemberCount",
    "Aktywni",
    (group) => `${group.activeMemberCount}/${group.memberCount}`
  ),
  sortableColumn<StudentGroupListItem, StudentGroupSortKey>("isActive", "Status", (group) =>
    group.isActive ? "Aktywna" : "Nieaktywna"
  ),
];

export default function StudentGroupTable({
  groups,
  isLoading,
  onSelectGroup,
  onSortChange,
  resetToFirstPageKey,
  selectedGroupId,
  sortDirection,
  sortKey,
}: StudentGroupTableProps) {
  return (
    <EntityTable
      columns={columns}
      getRowId={(group) => group.id}
      isLoading={isLoading}
      items={groups}
      onSelectRow={onSelectGroup}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedGroupId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
