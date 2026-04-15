import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { Enrollment } from "@/features/enrollments/types/enrollment";
import type {
  EnrollmentSortDirection,
  EnrollmentSortKey,
} from "@/features/enrollments/types/enrollmentForm";
import { formatPercentage } from "@/utils/format";

interface EnrollmentTableProps {
  enrollments: Enrollment[];
  isLoading: boolean;
  onSelectEnrollment: (enrollment: Enrollment) => void;
  onSortChange: (sortKey: EnrollmentSortKey) => void;
  selectedEnrollmentId: number | null;
  sortDirection: EnrollmentSortDirection;
  sortKey: EnrollmentSortKey;
}

const sortableColumns = [
  sortableColumn<Enrollment, EnrollmentSortKey>("id", "Id", (enrollment) => enrollment.id),
  sortableColumn<Enrollment, EnrollmentSortKey>("buyerFullName", "Kupujacy", (enrollment) =>
    enrollment.buyerFullName
  ),
  sortableColumn<Enrollment, EnrollmentSortKey>("courseCode", "Kod kursu", (enrollment) =>
    enrollment.courseCode
  ),
  sortableColumn<Enrollment, EnrollmentSortKey>("courseTitle", "Kurs", (enrollment) =>
    enrollment.courseTitle
  ),
  sortableColumn<Enrollment, EnrollmentSortKey>("statusLabel", "Status", (enrollment) =>
    enrollment.statusLabel
  ),
  sortableColumn<Enrollment, EnrollmentSortKey>("progressPercentage", "Postep", (enrollment) =>
    formatPercentage(enrollment.progressPercentage)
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
