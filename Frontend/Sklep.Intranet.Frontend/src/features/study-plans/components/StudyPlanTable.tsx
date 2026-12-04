import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { StudyPlanListItem } from "@/features/study-plans/types/studyPlan";
import type { StudyPlanSortKey } from "@/features/study-plans/types/studyPlanForm";

interface StudyPlanTableProps {
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectPlan: (plan: StudyPlanListItem) => void;
  onSortChange: (sortKey: StudyPlanSortKey) => void;
  page: number;
  selectedPlanId: number | null;
  plans: StudyPlanListItem[];
  sortDirection: "asc" | "desc";
  sortKey: StudyPlanSortKey;
  totalCount: number;
}

const tableColumns = [
  sortableColumn<StudyPlanListItem, StudyPlanSortKey>("id", "Id", (plan) => plan.id),
  sortableColumn<StudyPlanListItem, StudyPlanSortKey>("name", "Nazwa", (plan) => plan.name),
  sortableColumn<StudyPlanListItem, StudyPlanSortKey>("code", "Kod", (plan) => plan.code),
  sortableColumn<StudyPlanListItem, StudyPlanSortKey>("type", "Typ", (plan) => plan.typeLabel),
  sortableColumn<StudyPlanListItem, StudyPlanSortKey>(
    "semesterCount",
    "Semestry",
    (plan) => plan.semesterCount,
  ),
];

export default function StudyPlanTable({
  isLoading,
  onPageChange,
  onSelectPlan,
  onSortChange,
  page,
  selectedPlanId,
  plans,
  sortDirection,
  sortKey,
  totalCount,
}: StudyPlanTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(plan) => plan.id}
      isLoading={isLoading}
      items={plans}
      onSelectRow={onSelectPlan}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedPlanId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
