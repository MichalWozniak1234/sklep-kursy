import type { Lecturer } from "@/features/lecturers/types/lecturer";
import type {
  LecturerSortDirection,
  LecturerSortKey,
} from "@/features/lecturers/types/lecturerForm";

interface LecturerTableProps {
  isLoading: boolean;
  lecturers: Lecturer[];
  onSelectLecturer: (lecturer: Lecturer) => void;
  onSortChange: (sortKey: LecturerSortKey) => void;
  selectedLecturerId: number | null;
  sortDirection: LecturerSortDirection;
  sortKey: LecturerSortKey;
}

const sortableColumns: { key: LecturerSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "firstName", label: "Imie" },
  { key: "lastName", label: "Nazwisko" },
  { key: "fullName", label: "Pelne imie i nazwisko" },
];

export default function LecturerTable({
  isLoading,
  lecturers,
  onSelectLecturer,
  onSortChange,
  selectedLecturerId,
  sortDirection,
  sortKey,
}: LecturerTableProps) {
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
        {lecturers.map((lecturer) => (
          <tr
            key={lecturer.id}
            className={selectedLecturerId === lecturer.id ? "selected-row" : ""}
            onClick={() => onSelectLecturer(lecturer)}
          >
            <td>{lecturer.id}</td>
            <td>{lecturer.firstName}</td>
            <td>{lecturer.lastName}</td>
            <td>{lecturer.fullName}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
