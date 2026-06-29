import AdminPageLayout from "@/components/common/AdminPageLayout";
import FieldOfStudyFilters from "@/features/field-of-studies/components/FieldOfStudyFilters";
import FieldOfStudyForm from "@/features/field-of-studies/components/FieldOfStudyForm";
import FieldOfStudyTable from "@/features/field-of-studies/components/FieldOfStudyTable";
import { useFieldOfStudiesPage } from "@/features/field-of-studies/hooks/useFieldOfStudiesPage";

export default function FieldOfStudysPage() {
  const page = useFieldOfStudiesPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy kierunku" : "Edycja kierunku"}
      listTitle="Kierunki"
      filters={
        <FieldOfStudyFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadFieldOfStudys()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <FieldOfStudyTable
          fieldOfStudies={page.fieldOfStudies}
          isLoading={page.isLoading}
          onSelectFieldOfStudy={page.onSelectFieldOfStudy}
          onSortChange={page.handleSortChange}
          selectedFieldOfStudyId={page.selectedFieldOfStudyId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
        />
      }
      details={
        <FieldOfStudyForm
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
