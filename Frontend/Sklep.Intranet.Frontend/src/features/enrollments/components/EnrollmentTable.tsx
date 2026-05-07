import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { EnrollmentListItem } from "@/features/enrollments/types/enrollment";
import type {
  EnrollmentSortDirection,
  EnrollmentSortKey,
} from "@/features/enrollments/types/enrollmentForm";

interface EnrollmentTableProps {
  enrollments: EnrollmentListItem[];
  isLoading: boolean;
  onSelectEnrollment: (enrollment: EnrollmentListItem) => void;
  onSortChange: (sortKey: EnrollmentSortKey) => void;
  selectedEnrollmentId: number | null;
  sortDirection: EnrollmentSortDirection;
  sortKey: EnrollmentSortKey;
}

const sortableColumns = [
  sortableColumn<EnrollmentListItem, EnrollmentSortKey>("id", "Id", (enrollment) => enrollment.id),
  sortableColumn<EnrollmentListItem, EnrollmentSortKey>("buyerFullName", "Kupujacy", (enrollment) =>
    enrollment.buyerFullName
  ),
  sortableColumn<EnrollmentListItem, EnrollmentSortKey>("subjectCode", "Kod kursu", (enrollment) =>
    enrollment.subjectCode
  ),
  sortableColumn<EnrollmentListItem, EnrollmentSortKey>("subjectTitle", "Kurs", (enrollment) =>
    enrollment.subjectTitle
  ),
  sortableColumn<EnrollmentListItem, EnrollmentSortKey>("semesterName", "Semestr", (enrollment) =>
    enrollment.semesterName
  ),
  sortableColumn<EnrollmentListItem, EnrollmentSortKey>("statusLabel", "Status", (enrollment) =>
    enrollment.statusLabel
  ),
];

export default function EnrollmentTable({
  enrollments,
  isLoading,
  onSelectEnrollment,
  onSortChange,
  selectedEnrollmentId,
  sortDirection,
  sortKey,
}: EnrollmentTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(enrollment) => enrollment.id}
      isLoading={isLoading}
      items={enrollments}
      onSelectRow={onSelectEnrollment}
      onSortChange={onSortChange}
      selectedRowId={selectedEnrollmentId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
