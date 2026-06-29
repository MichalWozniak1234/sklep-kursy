import AdminPageLayout from "@/components/common/AdminPageLayout";
import StudyLanguageFilters from "@/features/study-languages/components/StudyLanguageFilters";
import StudyLanguageForm from "@/features/study-languages/components/StudyLanguageForm";
import StudyLanguageTable from "@/features/study-languages/components/StudyLanguageTable";
import { useStudyLanguagesPage } from "@/features/study-languages/hooks/useStudyLanguagesPage";

export default function StudyLanguagesPage() {
  const page = useStudyLanguagesPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy języka" : "Edycja języka"}
      listTitle="Języki"
      filters={
        <StudyLanguageFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadStudyLanguages()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <StudyLanguageTable
          studyLanguages={page.studyLanguages}
          isLoading={page.isLoading}
          onSelectStudyLanguage={page.onSelectStudyLanguage}
          onSortChange={page.handleSortChange}
          selectedStudyLanguageId={page.selectedStudyLanguageId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
        />
      }
      details={
        <StudyLanguageForm
          formState={page.formState}
          isCreating={page.isCreating}
          isSaving={page.isSaving}
          onCancel={page.handleCancel}
          onDelete={() => void page.handleDelete()}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
