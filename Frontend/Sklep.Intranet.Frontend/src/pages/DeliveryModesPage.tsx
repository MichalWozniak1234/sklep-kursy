import AdminPageLayout from "@/components/common/AdminPageLayout";
import DeliveryModeFilters from "@/features/delivery-modes/components/DeliveryModeFilters";
import DeliveryModeForm from "@/features/delivery-modes/components/DeliveryModeForm";
import DeliveryModeTable from "@/features/delivery-modes/components/DeliveryModeTable";
import { useDeliveryModesPage } from "@/features/delivery-modes/hooks/useDeliveryModesPage";

export default function DeliveryModesPage() {
  const page = useDeliveryModesPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy tryb realizacji" : "Edycja trybu realizacji"}
      listTitle="Tryby realizacji"
      filters={
        <DeliveryModeFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadDeliveryModes()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <DeliveryModeTable
          deliveryModes={page.deliveryModes}
          isLoading={page.isLoading}
          onSelectDeliveryMode={page.onSelectDeliveryMode}
          onSortChange={page.handleSortChange}
          selectedDeliveryModeId={page.selectedDeliveryModeId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
        />
      }
      details={
        <DeliveryModeForm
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
