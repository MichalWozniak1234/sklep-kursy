import AdminPageLayout from "@/components/common/AdminPageLayout";
import BuyerFilters from "@/features/buyers/components/BuyerFilters";
import BuyerForm from "@/features/buyers/components/BuyerForm";
import BuyerTable from "@/features/buyers/components/BuyerTable";
import { useBuyersPage } from "@/features/buyers/hooks/useBuyersPage";

export default function BuyersPage() {
  const buyerPage = useBuyersPage();

  return (
    <AdminPageLayout
      errorMessage={buyerPage.errorMessage}
      successMessage={buyerPage.successMessage}
      detailsTitle={buyerPage.formState.id === null ? "Nowy kupujący" : "Edycja kupującego"}
      listTitle="Kupujący"
      filters={
        <BuyerFilters
          searchText={buyerPage.searchText}
          isCreateDisabled={buyerPage.isSaving}
          onCreate={buyerPage.handleCreate}
          onSearchTextChange={buyerPage.setSearchText}
          status={buyerPage.statusFilter}
          onStatusChange={buyerPage.setStatusFilter}
          city={buyerPage.cityFilter}
          onCityChange={buyerPage.setCityFilter}
          onRefresh={() => void buyerPage.loadBuyers()}
        />
      }
      list={
        <BuyerTable
          buyers={buyerPage.filteredBuyers}
          isLoading={buyerPage.isLoading}
          onPageChange={buyerPage.setPage}
          onSelectBuyer={buyerPage.handleSelectBuyer}
          onSortChange={buyerPage.handleSortChange}
          page={buyerPage.page}
          selectedBuyerId={buyerPage.selectedBuyerId}
          sortDirection={buyerPage.sortDirection}
          sortKey={buyerPage.sortKey}
          totalCount={buyerPage.totalCount}
        />
      }
      details={
        <BuyerForm
          activeTab={buyerPage.activeTab}
          formState={buyerPage.formState}
          isCreating={buyerPage.isCreating}
          isSaving={buyerPage.isSaving}
          onCancel={buyerPage.handleCancel}
          onDelete={() => void buyerPage.handleDelete()}
          onSave={() => void buyerPage.handleSave()}
          onTabChange={buyerPage.setActiveTab}
          onUpdateField={buyerPage.updateField}
          selectedBuyer={buyerPage.selectedBuyer}
          validationErrors={buyerPage.validationErrors}
        />
      }
    />
  );
}
