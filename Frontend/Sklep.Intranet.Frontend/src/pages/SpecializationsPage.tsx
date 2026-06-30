import AdminPageLayout from "@/components/common/AdminPageLayout";
import SpecializationFilters from "@/features/specializations/components/SpecializationFilters";
import SpecializationForm from "@/features/specializations/components/SpecializationForm";
import SpecializationTable from "@/features/specializations/components/SpecializationTable";
import { useSpecializationsPage } from "@/features/specializations/hooks/useSpecializationsPage";

export default function SpecializationsPage() {
  const page = useSpecializationsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy specjalności" : "Edycja specjalności"}
      listTitle="Specjalności"
      filters={
        <SpecializationFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadSpecializations()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <SpecializationTable
          specializations={page.specializations}
          isLoading={page.isLoading}
          onSelectSpecialization={page.onSelectSpecialization}
          onSortChange={page.handleSortChange}
          selectedSpecializationId={page.selectedSpecializationId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
        />
      }
      details={
        <SpecializationForm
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
