import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { LecturerListItem } from "@/features/lecturers/types/lecturer";
import type {
  LecturerSortDirection,
  LecturerSortKey,
} from "@/features/lecturers/types/lecturerForm";

interface LecturerTableProps {
  isLoading: boolean;
  lecturers: LecturerListItem[];
  onPageChange: (page: number) => void;
  onSelectLecturer: (lecturer: LecturerListItem) => void;
  onSortChange: (sortKey: LecturerSortKey) => void;
  page: number;
  selectedLecturerId: number | null;
  sortDirection: LecturerSortDirection;
  sortKey: LecturerSortKey;
  totalCount: number;
}

const sortableColumns = [
  sortableColumn<LecturerListItem, LecturerSortKey>("id", "Id", (lecturer) => lecturer.id),
  sortableColumn<LecturerListItem, LecturerSortKey>("workerFullName", "Pracownik", (lecturer) =>
    lecturer.workerFullName || "-"
  ),
  sortableColumn<LecturerListItem, LecturerSortKey>("lecturerTitleName", "Tytul", (lecturer) =>
    lecturer.lecturerTitleName || "-"
  ),
  sortableColumn<LecturerListItem, LecturerSortKey>("firstName", "Imie", (lecturer) => lecturer.firstName),
  sortableColumn<LecturerListItem, LecturerSortKey>("lastName", "Nazwisko", (lecturer) =>
    lecturer.lastName
  ),
  sortableColumn<LecturerListItem, LecturerSortKey>("email", "Mail kontaktowy", (lecturer) =>
    lecturer.email || "-"
  ),
  sortableColumn<LecturerListItem, LecturerSortKey>("phoneNumber", "Telefon", (lecturer) =>
    lecturer.phoneNumber || "-"
  ),
  sortableColumn<LecturerListItem, LecturerSortKey>("fullName", "Pelne imie i nazwisko", (lecturer) =>
    lecturer.fullName
  ),
];

export default function LecturerTable({
  isLoading,
  lecturers,
  onPageChange,
  onSelectLecturer,
  onSortChange,
  page,
  selectedLecturerId,
  sortDirection,
  sortKey,
  totalCount,
}: LecturerTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(lecturer) => lecturer.id}
      isLoading={isLoading}
      items={lecturers}
      onSelectRow={onSelectLecturer}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedLecturerId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
