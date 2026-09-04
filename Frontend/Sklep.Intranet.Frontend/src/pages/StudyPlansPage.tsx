import AdminPageLayout from "@/components/common/AdminPageLayout";
import StudyPlanFilters from "@/features/study-plans/components/StudyPlanFilters";
import StudyPlanForm from "@/features/study-plans/components/StudyPlanForm";
import StudyPlanTable from "@/features/study-plans/components/StudyPlanTable";
import { useStudyPlansPage } from "@/features/study-plans/hooks/useStudyPlansPage";

export default function StudyPlansPage() {
  const studyPlanPage = useStudyPlansPage();

  return (
    <AdminPageLayout
      detailsTitle={studyPlanPage.formState.id === null ? "Nowy plan studiów" : "Edycja planu"}
      errorMessage={studyPlanPage.errorMessage}
      listTitle="Plany studiów"
      successMessage={studyPlanPage.successMessage}
      filters={
        <StudyPlanFilters
          isCreateDisabled={studyPlanPage.isSaving}
          onCreate={studyPlanPage.handleCreate}
          onRefresh={() => void studyPlanPage.loadPlans()}
          onSearchTextChange={studyPlanPage.setSearchText}
          onTypeFilterChange={studyPlanPage.setTypeFilter}
          searchText={studyPlanPage.searchText}
          typeFilter={studyPlanPage.typeFilter}
        />
      }
      list={
        <StudyPlanTable
          isLoading={studyPlanPage.isLoading}
          onPageChange={studyPlanPage.setPage}
          onSelectPlan={studyPlanPage.onSelectPlan}
          onSortChange={studyPlanPage.handleSortChange}
          page={studyPlanPage.page}
          selectedPlanId={studyPlanPage.selectedPlanId}
          plans={studyPlanPage.filteredPlans}
          sortDirection={studyPlanPage.sortDirection}
          sortKey={studyPlanPage.sortKey}
          totalCount={studyPlanPage.totalCount}
        />
      }
      details={
        <StudyPlanForm
          formState={studyPlanPage.formState}
          isCreating={studyPlanPage.isCreating}
          isLoadingDetails={studyPlanPage.isLoadingDetails}
          isSaving={studyPlanPage.isSaving}
          onCancel={studyPlanPage.handleCancel}
          onDelete={() => void studyPlanPage.handleDelete()}
          onExtrasError={studyPlanPage.handleExtrasError}
          onRefreshDetails={studyPlanPage.refreshDetails}
          onSave={() => void studyPlanPage.handleSave()}
          onUpdateField={studyPlanPage.updateField}
          onUpdateSpecializations={studyPlanPage.updateSpecializations}
          selectedPlanDetails={studyPlanPage.selectedPlanDetails}
        />
      }
    />
  );
}
