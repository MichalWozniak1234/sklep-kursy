import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Department } from "@/features/departments/types/department";
import type {
  DepartmentSortDirection,
  DepartmentSortKey,
} from "@/features/departments/types/departmentForm";

interface DepartmentTableProps {
  isLoading: boolean;
  departments: Department[];
  onSelectDepartment: (department: Department) => void;
  onSortChange: (sortKey: DepartmentSortKey) => void;
  resetToFirstPageKey: number;
  selectedDepartmentId: number | null;
  sortDirection: DepartmentSortDirection;
  sortKey: DepartmentSortKey;
}

const sortableColumns = [
  sortableColumn<Department, DepartmentSortKey>("id", "Id", (item) => item.id),
  sortableColumn<Department, DepartmentSortKey>("name", "Nazwa", (item) => item.name),
  sortableColumn<Department, DepartmentSortKey>("code", "Kod", (item) => item.code || "-"),
];

export default function DepartmentTable({
  isLoading,
  departments,
  onSelectDepartment,
  onSortChange,
  resetToFirstPageKey,
  selectedDepartmentId,
  sortDirection,
  sortKey,
}: DepartmentTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(item) => item.id}
      isLoading={isLoading}
      items={departments}
      onSelectRow={onSelectDepartment}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedDepartmentId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
