import EntityTable from "@/components/common/EntityTable";
import { sortableColumn } from "@/components/common/entityTableColumns";
import type { StudyLanguage } from "@/features/study-languages/types/studyLanguage";
import type {
  StudyLanguageSortDirection,
  StudyLanguageSortKey,
} from "@/features/study-languages/types/studyLanguageForm";

interface StudyLanguageTableProps {
  studyLanguages: StudyLanguage[];
  isLoading: boolean;
  onSelectStudyLanguage: (studyLanguage: StudyLanguage) => void;
  onSortChange: (sortKey: StudyLanguageSortKey) => void;
  resetToFirstPageKey: number;
  selectedStudyLanguageId: number | null;
  sortDirection: StudyLanguageSortDirection;
  sortKey: StudyLanguageSortKey;
}

const tableColumns = [
  sortableColumn<StudyLanguage, StudyLanguageSortKey>("id", "Id", (item) => item.id),
  sortableColumn<StudyLanguage, StudyLanguageSortKey>("name", "Nazwa", (item) => item.name),
];

export default function StudyLanguageTable({
  studyLanguages,
  isLoading,
  onSelectStudyLanguage,
  onSortChange,
  resetToFirstPageKey,
  selectedStudyLanguageId,
  sortDirection,
  sortKey,
}: StudyLanguageTableProps) {
  return (
    <EntityTable
      columns={tableColumns}
      getRowId={(studyLanguage) => studyLanguage.id}
      isLoading={isLoading}
      items={studyLanguages}
      onSelectRow={onSelectStudyLanguage}
      onSortChange={onSortChange}
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedStudyLanguageId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
