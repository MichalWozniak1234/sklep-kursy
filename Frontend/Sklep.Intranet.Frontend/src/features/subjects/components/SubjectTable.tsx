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
  onSelectSubject: (subject: SubjectListItem) => void;
  onSortChange: (sortKey: SubjectSortKey) => void;
  resetToFirstPageKey: number;
  selectedSubjectId: number | null;
  sortDirection: SubjectSortDirection;
  sortKey: SubjectSortKey;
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
  onSelectSubject,
  onSortChange,
  resetToFirstPageKey,
  selectedSubjectId,
  sortDirection,
  sortKey,
}: SubjectTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(subject) => subject.id}
      isLoading={isLoading}
      items={subjects}
      onSelectRow={onSelectSubject}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedSubjectId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
