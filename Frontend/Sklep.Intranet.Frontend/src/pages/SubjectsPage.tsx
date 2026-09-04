import AdminPageLayout from "@/components/common/AdminPageLayout";
import SubjectFilters from "@/features/subjects/components/SubjectFilters";
import SubjectForm from "@/features/subjects/components/SubjectForm";
import SubjectTable from "@/features/subjects/components/SubjectTable";
import { useSubjectsPage } from "@/features/subjects/hooks/useSubjectsPage";

export default function SubjectsPage() {
  const subjectPage = useSubjectsPage();

  return (
    <AdminPageLayout
      errorMessage={subjectPage.errorMessage}
      successMessage={subjectPage.successMessage}
      detailsTitle={subjectPage.formState.id === null ? "Nowy przedmiot" : "Edycja przedmiotu"}
      listTitle="Przedmioty"
      filters={
        <SubjectFilters
          categories={subjectPage.categories}
          isCreateDisabled={subjectPage.isSaving}
          onCreate={subjectPage.handleCreate}
          onRefresh={() => void subjectPage.loadSubjects()}
          onSearchTextChange={subjectPage.setSearchText}
          onSelectedCategoryIdsChange={subjectPage.setSelectedCategoryIds}
          searchText={subjectPage.searchText}
          selectedCategoryIds={subjectPage.selectedCategoryIds}
        />
      }
      list={
        <SubjectTable
          isLoading={subjectPage.isLoading}
          onPageChange={subjectPage.setPage}
          onSelectSubject={subjectPage.onSelectSubject}
          onSortChange={subjectPage.handleSortChange}
          page={subjectPage.page}
          selectedSubjectId={subjectPage.selectedSubjectId}
          sortDirection={subjectPage.sortDirection}
          sortKey={subjectPage.sortKey}
          subjects={subjectPage.filteredSubjects}
          totalCount={subjectPage.totalCount}
        />
      }
      details={
        <SubjectForm
          activeTab={subjectPage.activeTab}
          categories={subjectPage.categories}
          courseDeliveryForms={subjectPage.courseDeliveryForms}
          formState={subjectPage.formState}
          isCreating={subjectPage.isCreating}
          isSaving={subjectPage.isSaving}
          onAddDelivery={subjectPage.addDelivery}
          onCancel={subjectPage.handleCancel}
          onDelete={() => void subjectPage.handleDelete()}
          onRemoveDelivery={subjectPage.removeDelivery}
          onSave={() => void subjectPage.handleSave()}
          onTabChange={subjectPage.setActiveTab}
          onUpdateDeliveryField={subjectPage.updateDeliveryField}
          onUpdateField={subjectPage.updateFormField}
          selectedSubject={subjectPage.selectedSubject}
          validationErrors={subjectPage.validationErrors}
        />
      }
    />
  );
}
