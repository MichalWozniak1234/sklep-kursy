import AdminPageLayout from "@/components/common/AdminPageLayout";
import SystemParameterFilters from "@/features/system-parameters/components/SystemParameterFilters";
import SystemParameterForm from "@/features/system-parameters/components/SystemParameterForm";
import SystemParameterTable from "@/features/system-parameters/components/SystemParameterTable";
import { useSystemParametersPage } from "@/features/system-parameters/hooks/useSystemParametersPage";

export default function SystemParametersPage() {
  const page = useSystemParametersPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle="Edycja parametru systemu"
      listTitle="Parametry systemu"
      filters={
        <SystemParameterFilters
          onRefresh={() => void page.loadSystemParameters()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <SystemParameterTable
          isLoading={page.isLoading}
          onSelectSystemParameter={page.onSelectSystemParameter}
          onSortChange={page.handleSortChange}
          selectedSystemParameterId={page.selectedSystemParameterId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          systemParameters={page.systemParameters}
        />
      }
      details={
        <SystemParameterForm
          formState={page.formState}
          isSaving={page.isSaving}
          onCancel={page.handleCancel}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
