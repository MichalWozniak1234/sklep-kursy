import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { CourseDeliveryForm } from "@/features/course-delivery-forms/types/courseDeliveryForm";
import type {
  CourseDeliveryFormSortDirection,
  CourseDeliveryFormSortKey,
} from "@/features/course-delivery-forms/types/courseDeliveryFormForm";

interface CourseDeliveryFormTableProps {
  courseDeliveryForms: CourseDeliveryForm[];
  isLoading: boolean;
  onSelectCourseDeliveryForm: (courseDeliveryForm: CourseDeliveryForm) => void;
  onSortChange: (sortKey: CourseDeliveryFormSortKey) => void;
  resetToFirstPageKey: number;
  selectedCourseDeliveryFormId: number | null;
  sortDirection: CourseDeliveryFormSortDirection;
  sortKey: CourseDeliveryFormSortKey;
}

const tableColumns = [
  sortableColumn<CourseDeliveryForm, CourseDeliveryFormSortKey>("id", "Id", (item) => item.id),
  sortableColumn<CourseDeliveryForm, CourseDeliveryFormSortKey>("name", "Nazwa", (item) => item.name),
  sortableColumn<CourseDeliveryForm, CourseDeliveryFormSortKey>(
    "hourlyRate",
    "Stawka godzinowa",
    (item) => item.hourlyRate
  ),
];

export default function CourseDeliveryFormTable({
  courseDeliveryForms,
  isLoading,
  onSelectCourseDeliveryForm,
  onSortChange,
  resetToFirstPageKey,
  selectedCourseDeliveryFormId,
  sortDirection,
  sortKey,
}: CourseDeliveryFormTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(courseDeliveryForm) => courseDeliveryForm.id}
      isLoading={isLoading}
      items={courseDeliveryForms}
      onSelectRow={onSelectCourseDeliveryForm}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedCourseDeliveryFormId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
