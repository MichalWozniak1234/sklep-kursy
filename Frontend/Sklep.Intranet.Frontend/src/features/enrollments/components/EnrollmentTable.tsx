import type { Enrollment } from "@/features/enrollments/types/enrollment";
import type {
  EnrollmentSortDirection,
  EnrollmentSortKey,
} from "@/features/enrollments/types/enrollmentForm";

interface EnrollmentTableProps {
  enrollments: Enrollment[];
  isLoading: boolean;
  onSelectEnrollment: (enrollment: Enrollment) => void;
  onSortChange: (sortKey: EnrollmentSortKey) => void;
  selectedEnrollmentId: number | null;
  sortDirection: EnrollmentSortDirection;
  sortKey: EnrollmentSortKey;
}

const sortableColumns: { key: EnrollmentSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "buyerFullName", label: "Kupujacy" },
  { key: "courseCode", label: "Kod kursu" },
  { key: "courseTitle", label: "Kurs" },
  { key: "statusLabel", label: "Status" },
  { key: "progressPercentage", label: "Postep" },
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
  if (isLoading) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          {sortableColumns.map((column) => (
            <th key={column.key}>
              <button className="sort-button" onClick={() => onSortChange(column.key)}>
                {column.label}
                {sortKey === column.key
                  ? ` ${sortDirection === "asc" ? "^" : "v"}`
                  : ""}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {enrollments.map((enrollment) => (
          <tr
            key={enrollment.id}
            className={selectedEnrollmentId === enrollment.id ? "selected-row" : ""}
            onClick={() => onSelectEnrollment(enrollment)}
          >
            <td>{enrollment.id}</td>
            <td>{enrollment.buyerFullName}</td>
            <td>{enrollment.courseCode}</td>
            <td>{enrollment.courseTitle}</td>
            <td>{enrollment.statusLabel}</td>
            <td>{enrollment.progressPercentage.toFixed(2)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
