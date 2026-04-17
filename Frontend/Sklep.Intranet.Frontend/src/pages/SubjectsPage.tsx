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
          onPromotionFilterChange={subjectPage.setPromotionFilter}
          onRefresh={() => void subjectPage.loadSubjects()}
          onSearchTextChange={subjectPage.setSearchText}
          onSelectedCategoryIdChange={subjectPage.setSelectedCategoryId}
          promotionFilter={subjectPage.promotionFilter}
          searchText={subjectPage.searchText}
          selectedCategoryId={subjectPage.selectedCategoryId}
        />
      }
      list={
        <SubjectTable
          isLoading={subjectPage.isLoading}
          onSelectSubject={subjectPage.onSelectSubject}
          onSortChange={subjectPage.handleSortChange}
          selectedSubjectId={subjectPage.selectedSubjectId}
          sortDirection={subjectPage.sortDirection}
          sortKey={subjectPage.sortKey}
          subjects={subjectPage.filteredSubjects}
        />
      }
      details={
        <SubjectForm
          activeTab={subjectPage.activeTab}
          categories={subjectPage.categories}
          formState={subjectPage.formState}
          isCreating={subjectPage.isCreating}
          isSaving={subjectPage.isSaving}
          onCancel={subjectPage.handleCancel}
          onDelete={() => void subjectPage.handleDelete()}
          onSave={() => void subjectPage.handleSave()}
          onTabChange={subjectPage.setActiveTab}
          onUpdateField={subjectPage.updateFormField}
          selectedSubject={subjectPage.selectedSubject}
          validationErrors={subjectPage.validationErrors}
        />
      }
    />
  );
}
