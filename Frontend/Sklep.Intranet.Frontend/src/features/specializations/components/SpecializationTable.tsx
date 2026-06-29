import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Specialization } from "@/features/specializations/types/specialization";
import type {
  SpecializationSortDirection,
  SpecializationSortKey,
} from "@/features/specializations/types/specializationForm";

interface SpecializationTableProps {
  specializations: Specialization[];
  isLoading: boolean;
  onSelectSpecialization: (specialization: Specialization) => void;
  onSortChange: (sortKey: SpecializationSortKey) => void;
  resetToFirstPageKey: number;
  selectedSpecializationId: number | null;
  sortDirection: SpecializationSortDirection;
  sortKey: SpecializationSortKey;
}

const tableColumns = [
  sortableColumn<Specialization, SpecializationSortKey>("id", "Id", (item) => item.id),
  sortableColumn<Specialization, SpecializationSortKey>("name", "Nazwa", (item) => item.name),
];

export default function SpecializationTable({
  specializations,
  isLoading,
  onSelectSpecialization,
  onSortChange,
  resetToFirstPageKey,
  selectedSpecializationId,
  sortDirection,
  sortKey,
}: SpecializationTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(specialization) => specialization.id}
      isLoading={isLoading}
      items={specializations}
      onSelectRow={onSelectSpecialization}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedSpecializationId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
