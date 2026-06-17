import AdminPageLayout from "@/components/common/AdminPageLayout";
import JobPositionFilters from "@/features/job-positions/components/JobPositionFilters";
import JobPositionForm from "@/features/job-positions/components/JobPositionForm";
import JobPositionTable from "@/features/job-positions/components/JobPositionTable";
import { useJobPositionsPage } from "@/features/job-positions/hooks/useJobPositionsPage";

export default function JobPositionsPage() {
  const page = useJobPositionsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowa funkcja" : "Edycja funkcji"}
      listTitle="Funkcje"
      filters={
        <JobPositionFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadJobPositions()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <JobPositionTable
          isLoading={page.isLoading}
          jobPositions={page.jobPositions}
          onSelectJobPosition={page.onSelectJobPosition}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedJobPositionId={page.selectedJobPositionId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <JobPositionForm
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
