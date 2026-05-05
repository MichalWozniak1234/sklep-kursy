import AdminPageLayout from "@/components/common/AdminPageLayout";
import SemesterFilters from "@/features/semesters/components/SemesterFilters";
import SemesterForm from "@/features/semesters/components/SemesterForm";
import SemesterTable from "@/features/semesters/components/SemesterTable";
import { useSemestersPage } from "@/features/semesters/hooks/useSemestersPage";

export default function SemestersPage() {
  const semesterPage = useSemestersPage();

  return (
    <AdminPageLayout
      // title="Semestry"
      // description="Zarządzanie semestrami akademickimi wykorzystywanymi w wydaniach kursów."
      errorMessage={semesterPage.errorMessage}
      successMessage={semesterPage.successMessage}
      detailsTitle={semesterPage.formState.id === null ? "Nowy semestr" : "Edycja semestru"}
      listTitle="Semestry"
      filters={
        <SemesterFilters
          isCreateDisabled={semesterPage.isSaving}
          onCreate={semesterPage.handleCreate}
          onRefresh={() => void semesterPage.loadSemesters()}
          onSearchTextChange={semesterPage.setSearchText}
          onTypeFilterChange={semesterPage.setTypeFilter}
          searchText={semesterPage.searchText}
          typeFilter={semesterPage.typeFilter}
        />
      }
      list={
        <SemesterTable
          isLoading={semesterPage.isLoading}
          onSelectSemester={semesterPage.onSelectSemester}
          onSortChange={semesterPage.handleSortChange}
          resetToFirstPageKey={semesterPage.tableResetToFirstPageKey}
          selectedSemesterId={semesterPage.selectedSemesterId}
          semesters={semesterPage.filteredSemesters}
          sortDirection={semesterPage.sortDirection}
          sortKey={semesterPage.sortKey}
        />
      }
      details={
        <SemesterForm
          formState={semesterPage.formState}
          isCreating={semesterPage.isCreating}
          isSaving={semesterPage.isSaving}
          onCancel={semesterPage.handleCancel}
          onDelete={() => void semesterPage.handleDelete()}
          onSave={() => void semesterPage.handleSave()}
          onUpdateField={semesterPage.updateField}
          validationErrors={semesterPage.validationErrors}
        />
      }
    />
  );
}
