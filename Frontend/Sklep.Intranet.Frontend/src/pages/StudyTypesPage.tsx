import AdminPageLayout from "@/components/common/AdminPageLayout";
import StudyTypeFilters from "@/features/study-types/components/StudyTypeFilters";
import StudyTypeForm from "@/features/study-types/components/StudyTypeForm";
import StudyTypeTable from "@/features/study-types/components/StudyTypeTable";
import { useStudyTypesPage } from "@/features/study-types/hooks/useStudyTypesPage";

export default function StudyTypesPage() {
  const page = useStudyTypesPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy rodzaj studiów" : "Edycja rodzaju studiów"}
      listTitle="Rodzaje studiów"
      filters={
        <StudyTypeFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadStudyTypes()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <StudyTypeTable
          studyTypes={page.studyTypes}
          isLoading={page.isLoading}
          onSelectStudyType={page.onSelectStudyType}
          onSortChange={page.handleSortChange}
          selectedStudyTypeId={page.selectedStudyTypeId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
        />
      }
      details={
        <StudyTypeForm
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
