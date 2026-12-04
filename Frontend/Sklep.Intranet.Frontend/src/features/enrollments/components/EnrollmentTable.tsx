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
  onPageChange: (page: number) => void;
  page: number;
  selectedEnrollmentId: number | null;
  sortDirection: EnrollmentSortDirection;
  sortKey: EnrollmentSortKey;
  totalCount: number;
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
  onPageChange,
  page,
  selectedEnrollmentId,
  sortDirection,
  sortKey,
  totalCount,
}: EnrollmentTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(enrollment) => enrollment.id}
      isLoading={isLoading}
      items={enrollments}
      onSelectRow={onSelectEnrollment}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedEnrollmentId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
