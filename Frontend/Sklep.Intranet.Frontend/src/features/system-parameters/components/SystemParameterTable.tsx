import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { SystemParameter } from "@/features/system-parameters/types/systemParameter";
import { getSystemParameterValueTypeLabel } from "@/features/system-parameters/types/systemParameter";
import type {
  SystemParameterSortDirection,
  SystemParameterSortKey,
} from "@/features/system-parameters/types/systemParameterForm";

interface SystemParameterTableProps {
  isLoading: boolean;
  onSelectSystemParameter: (systemParameter: SystemParameter) => void;
  onSortChange: (sortKey: SystemParameterSortKey) => void;
  selectedSystemParameterId: number | null;
  sortDirection: SystemParameterSortDirection;
  sortKey: SystemParameterSortKey;
  systemParameters: SystemParameter[];
}

const tableColumns = [
  sortableColumn<SystemParameter, SystemParameterSortKey>("id", "Id", (item) => item.id),
  sortableColumn<SystemParameter, SystemParameterSortKey>("name", "Nazwa", (item) => item.name),
  sortableColumn<SystemParameter, SystemParameterSortKey>("value", "Wartosc", (item) => item.value),
  sortableColumn<SystemParameter, SystemParameterSortKey>("valueType", "Typ", (item) =>
    getSystemParameterValueTypeLabel(item.valueType)
  ),
];

export default function SystemParameterTable({
  isLoading,
  onSelectSystemParameter,
  onSortChange,
  selectedSystemParameterId,
  sortDirection,
  sortKey,
  systemParameters,
}: SystemParameterTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(systemParameter) => systemParameter.id}
      isLoading={isLoading}
      items={systemParameters}
      onSelectRow={onSelectSystemParameter}
      onSortChange={onSortChange}
      selectedRowId={selectedSystemParameterId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
