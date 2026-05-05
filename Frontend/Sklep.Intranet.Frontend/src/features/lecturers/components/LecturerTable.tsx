import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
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
  resetToFirstPageKey: number;
  selectedLecturerId: number | null;
  sortDirection: LecturerSortDirection;
  sortKey: LecturerSortKey;
}

const sortableColumns = [
  sortableColumn<Lecturer, LecturerSortKey>("id", "Id", (lecturer) => lecturer.id),
  sortableColumn<Lecturer, LecturerSortKey>("lecturerTitleName", "Tytul", (lecturer) =>
    lecturer.lecturerTitleName || "-"
  ),
  sortableColumn<Lecturer, LecturerSortKey>("firstName", "Imie", (lecturer) => lecturer.firstName),
  sortableColumn<Lecturer, LecturerSortKey>("lastName", "Nazwisko", (lecturer) =>
    lecturer.lastName
  ),
  sortableColumn<Lecturer, LecturerSortKey>("email", "E-mail", (lecturer) => lecturer.email || "-"),
  sortableColumn<Lecturer, LecturerSortKey>("phoneNumber", "Telefon", (lecturer) =>
    lecturer.phoneNumber || "-"
  ),
  sortableColumn<Lecturer, LecturerSortKey>("fullName", "Pelne imie i nazwisko", (lecturer) =>
    lecturer.fullName
  ),
];

export default function LecturerTable({
  isLoading,
  lecturers,
  onSelectLecturer,
  onSortChange,
  resetToFirstPageKey,
  selectedLecturerId,
  sortDirection,
  sortKey,
}: LecturerTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(lecturer) => lecturer.id}
      isLoading={isLoading}
      items={lecturers}
      onSelectRow={onSelectLecturer}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedLecturerId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
