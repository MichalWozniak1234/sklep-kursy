import AdminPageLayout from "@/components/common/AdminPageLayout";
import UniversityFilters from "@/features/universities/components/UniversityFilters";
import UniversityForm from "@/features/universities/components/UniversityForm";
import UniversityTable from "@/features/universities/components/UniversityTable";
import { useUniversitiesPage } from "@/features/universities/hooks/useUniversitiesPage";

export default function universitiesPage() {
  const page = useUniversitiesPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy uczelni" : "Edycja uczelni"}
      listTitle="Uczelnie"
      filters={
        <UniversityFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loaduniversities()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <UniversityTable
          universities={page.universities}
          isLoading={page.isLoading}
          onSelectUniversity={page.onSelectUniversity}
          onSortChange={page.handleSortChange}
          selectedUniversityId={page.selectedUniversityId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
        />
      }
      details={
        <UniversityForm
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
