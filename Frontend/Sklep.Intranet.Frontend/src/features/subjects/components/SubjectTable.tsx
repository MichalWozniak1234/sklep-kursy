import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type {
  SubjectSortDirection,
  SubjectSortKey,
} from "@/features/subjects/types/subjectForm";
import type { SubjectListItem } from "@/features/subjects/types/subject";

interface SubjectTableProps {
  subjects: SubjectListItem[];
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectSubject: (subject: SubjectListItem) => void;
  onSortChange: (sortKey: SubjectSortKey) => void;
  page: number;
  selectedSubjectId: number | null;
  sortDirection: SubjectSortDirection;
  sortKey: SubjectSortKey;
  totalCount: number;
}

const tableColumns = [
  sortableColumn<SubjectListItem, SubjectSortKey>("id", "Id", (subject) => subject.id),
  sortableColumn<SubjectListItem, SubjectSortKey>("code", "Kod", (subject) => subject.code),
  sortableColumn<SubjectListItem, SubjectSortKey>("title", "Nazwa", (subject) => subject.title),
  sortableColumn<SubjectListItem, SubjectSortKey>("categoryName", "Kategoria", (subject) =>
    subject.categoryName || "-"
  ),
  sortableColumn<SubjectListItem, SubjectSortKey>("courseCount", "Kursy", (subject) => subject.courseCount),
  sortableColumn<SubjectListItem, SubjectSortKey>("activeCourseCount", "Aktywne kursy", (subject) =>
    subject.activeCourseCount
  ),
];

export default function SubjectTable({
  subjects,
  isLoading,
  onPageChange,
  onSelectSubject,
  onSortChange,
  page,
  selectedSubjectId,
  sortDirection,
  sortKey,
  totalCount,
}: SubjectTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(subject) => subject.id}
      isLoading={isLoading}
      items={subjects}
      onSelectRow={onSelectSubject}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedSubjectId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
