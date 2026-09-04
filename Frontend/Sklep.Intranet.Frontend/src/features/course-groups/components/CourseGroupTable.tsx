import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { CourseGroupListItem } from "@/features/course-groups/types/courseGroup";
import type {
  CourseGroupSortDirection,
  CourseGroupSortKey,
} from "@/features/course-groups/types/courseGroupForm";

interface CourseGroupTableProps {
  groups: CourseGroupListItem[];
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectGroup: (group: CourseGroupListItem) => void;
  onSortChange: (sortKey: CourseGroupSortKey) => void;
  page: number;
  selectedGroupId: number | null;
  sortDirection: CourseGroupSortDirection;
  sortKey: CourseGroupSortKey;
  totalCount: number;
}

const columns = [
  sortableColumn<CourseGroupListItem, CourseGroupSortKey>("id", "Id", (group) => group.id),
  sortableColumn<CourseGroupListItem, CourseGroupSortKey>(
    "courseCode",
    "Kurs",
    (group) => group.courseCode
  ),
  sortableColumn<CourseGroupListItem, CourseGroupSortKey>(
    "courseTitle",
    "Przedmiot",
    (group) => group.courseTitle
  ),
  sortableColumn<CourseGroupListItem, CourseGroupSortKey>("name", "Grupa", (group) => group.name),
  sortableColumn<CourseGroupListItem, CourseGroupSortKey>(
    "studentGroupCount",
    "Grupy",
    (group) => group.studentGroupCount
  ),
  sortableColumn<CourseGroupListItem, CourseGroupSortKey>(
    "activeMemberCount",
    "Aktywni",
    (group) => `${group.activeMemberCount}/${group.memberCount}`
  ),
  sortableColumn<CourseGroupListItem, CourseGroupSortKey>("isActive", "Status", (group) =>
    group.isActive ? "Aktywna" : "Nieaktywna"
  ),
];

export default function CourseGroupTable({
  groups,
  isLoading,
  onPageChange,
  onSelectGroup,
  onSortChange,
  page,
  selectedGroupId,
  sortDirection,
  sortKey,
  totalCount,
}: CourseGroupTableProps) {
  return (
    <EntityTable
      columns={columns}
      getRowId={(group) => group.id}
      isLoading={isLoading}
      items={groups}
      onSelectRow={onSelectGroup}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedGroupId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
