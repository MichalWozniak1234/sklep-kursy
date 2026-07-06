import AdminPageLayout from "@/components/common/AdminPageLayout";
import WorkerFilters from "@/features/workers/components/WorkerFilters";
import WorkerForm from "@/features/workers/components/WorkerForm";
import WorkerTable from "@/features/workers/components/WorkerTable";
import { useWorkersPage } from "@/features/workers/hooks/useWorkersPage";

export default function WorkersPage() {
  const page = useWorkersPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy pracownik" : "Edycja pracownika"}
      listTitle="Pracownicy"
      filters={
        <WorkerFilters
          canCreate={page.canEditWorkerHr}
          departments={page.departments}
          departmentFilter={page.departmentFilter}
          firstNameText={page.firstNameText}
          isCreateDisabled={page.isSaving}
          lastNameText={page.lastNameText}
          onCreate={page.handleCreate}
          onDepartmentFilterChange={page.setDepartmentFilter}
          onFirstNameTextChange={page.setFirstNameText}
          onLastNameTextChange={page.setLastNameText}
          onRefresh={() => void page.loadWorkers()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <WorkerTable
          isLoading={page.isLoading}
          workers={page.filteredWorkers}
          onSelectWorker={page.onSelectWorker}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedWorkerId={page.selectedWorkerId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <WorkerForm
          canAssignPortalFunctions={page.canAssignPortalFunctions}
          canEditWorkerHr={page.canEditWorkerHr}
          departments={page.departments}
          formState={page.formState}
          isCreating={page.isCreating}
          isCreatingPortalAccount={page.isCreatingPortalAccount}
          isSaving={page.isSaving}
          isSavingPortalFunctions={page.isSavingPortalFunctions}
          jobPositions={page.jobPositions}
          portalFunctions={page.portalFunctions}
          onCancel={page.handleCancel}
          onCreatePortalAccount={() => void page.handleCreatePortalAccount()}
          onDelete={() => void page.handleDelete()}
          onSave={() => void page.handleSave()}
          onSavePortalFunctions={() => void page.handleSavePortalFunctions()}
          onTogglePortalFunction={page.togglePortalFunction}
          onUpdateField={page.updateField}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
