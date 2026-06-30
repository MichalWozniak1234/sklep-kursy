import AdminPageLayout from "@/components/common/AdminPageLayout";
import FacultyFilters from "@/features/faculties/components/FacultyFilters";
import FacultyForm from "@/features/faculties/components/FacultyForm";
import FacultyTable from "@/features/faculties/components/FacultyTable";
import { useFacultiesPage } from "@/features/faculties/hooks/useFacultiesPage";

export default function FacultysPage() {
  const page = useFacultiesPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy wydziału" : "Edycja wydziału"}
      listTitle="Wydziały"
      filters={
        <FacultyFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadFacultys()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <FacultyTable
          faculties={page.faculties}
          isLoading={page.isLoading}
          onSelectFaculty={page.onSelectFaculty}
          onSortChange={page.handleSortChange}
          selectedFacultyId={page.selectedFacultyId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
        />
      }
      details={
        <FacultyForm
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
