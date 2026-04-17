import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type {
  SubjectSortDirection,
  SubjectSortKey,
} from "@/features/subjects/types/subjectForm";
import type { Subject } from "@/features/subjects/types/subject";

interface SubjectTableProps {
  subjects: Subject[];
  isLoading: boolean;
  onSelectSubject: (subject: Subject) => void;
  onSortChange: (sortKey: SubjectSortKey) => void;
  selectedSubjectId: number | null;
  sortDirection: SubjectSortDirection;
  sortKey: SubjectSortKey;
}

const tableColumns = [
  sortableColumn<Subject, SubjectSortKey>("id", "Id", (subject) => subject.id),
  sortableColumn<Subject, SubjectSortKey>("code", "Kod", (subject) => subject.code),
  sortableColumn<Subject, SubjectSortKey>("title", "Nazwa", (subject) => subject.title),
  sortableColumn<Subject, SubjectSortKey>("categoryName", "Kategoria", (subject) =>
    subject.categoryName || "-"
  ),
  sortableColumn<Subject, SubjectSortKey>("isPromoted", "Promowany", (subject) =>
    subject.isPromoted ? "Tak" : "Nie"
  ),
  sortableColumn<Subject, SubjectSortKey>("courseCount", "Kursy", (subject) => subject.courseCount),
  sortableColumn<Subject, SubjectSortKey>("activeCourseCount", "Aktywne kursy", (subject) =>
    subject.activeCourseCount
  ),
];

export default function SubjectTable({
  subjects,
  isLoading,
  onSelectSubject,
  onSortChange,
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
      selectedRowId={selectedSubjectId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
