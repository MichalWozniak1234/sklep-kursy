import AdminPageLayout from "@/components/common/AdminPageLayout";
import DepartmentFilters from "@/features/departments/components/DepartmentFilters";
import DepartmentForm from "@/features/departments/components/DepartmentForm";
import DepartmentTable from "@/features/departments/components/DepartmentTable";
import { useDepartmentsPage } from "@/features/departments/hooks/useDepartmentsPage";

export default function DepartmentsPage() {
  const page = useDepartmentsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy dzial" : "Edycja dzialu"}
      listTitle="Dzialy"
      filters={
        <DepartmentFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadDepartments()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <DepartmentTable
          isLoading={page.isLoading}
          departments={page.departments}
          onSelectDepartment={page.onSelectDepartment}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedDepartmentId={page.selectedDepartmentId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <DepartmentForm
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
