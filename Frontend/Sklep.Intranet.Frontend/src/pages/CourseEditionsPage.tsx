import AdminPageLayout from "@/components/common/AdminPageLayout";
import CourseEditionFilters from "@/features/course-editions/components/CourseEditionFilters";
import CourseEditionForm from "@/features/course-editions/components/CourseEditionForm";
import CourseEditionTable from "@/features/course-editions/components/CourseEditionTable";
import { useCourseEditionsPage } from "@/features/course-editions/hooks/useCourseEditionsPage";

export default function CourseEditionsPage() {
  const courseEditionPage = useCourseEditionsPage();

  return (
    <AdminPageLayout
      // title="Wydania kursów"
      // description="Zarządzanie konkretnymi edycjami kursów, semestrami i prowadzącymi."
      errorMessage={courseEditionPage.errorMessage}
      successMessage={courseEditionPage.successMessage}
      detailsTitle={
        courseEditionPage.formState.id === null
          ? "Nowe wydanie kursu"
          : "Edycja wydania kursu"
      }
      listTitle="Wydania kursów"
      filters={
        <CourseEditionFilters
          activeFilter={courseEditionPage.activeFilter}
          courses={courseEditionPage.courses}
          isCreateDisabled={courseEditionPage.isSaving}
          onActiveFilterChange={courseEditionPage.setActiveFilter}
          onCreate={courseEditionPage.handleCreate}
          onRefresh={() => void courseEditionPage.loadCourseEditions()}
          onSearchTextChange={courseEditionPage.setSearchText}
          onSelectedCourseIdChange={courseEditionPage.setSelectedCourseId}
          onSelectedSemesterIdChange={courseEditionPage.setSelectedSemesterId}
          onSelectedStatusChange={courseEditionPage.setSelectedStatus}
          searchText={courseEditionPage.searchText}
          selectedCourseId={courseEditionPage.selectedCourseId}
          selectedSemesterId={courseEditionPage.selectedSemesterId}
          selectedStatus={courseEditionPage.selectedStatus}
          semesters={courseEditionPage.semesters}
        />
      }
      list={
        <CourseEditionTable
          courseEditions={courseEditionPage.courseEditions}
          isLoading={courseEditionPage.isLoading}
          onSelectCourseEdition={courseEditionPage.onSelectCourseEdition}
          onSortChange={courseEditionPage.handleSortChange}
          selectedCourseEditionId={courseEditionPage.selectedCourseEditionId}
          sortDirection={courseEditionPage.sortDirection}
          sortKey={courseEditionPage.sortKey}
        />
      }
      details={
        <CourseEditionForm
          activeTab={courseEditionPage.activeTab}
          courses={courseEditionPage.courses}
          formState={courseEditionPage.formState}
          isCreating={courseEditionPage.isCreating}
          isSaving={courseEditionPage.isSaving}
          lecturers={courseEditionPage.lecturers}
          onCancel={courseEditionPage.handleCancel}
          onDelete={() => void courseEditionPage.handleDelete()}
          onSave={() => void courseEditionPage.handleSave()}
          onTabChange={courseEditionPage.setActiveTab}
          onUpdateField={courseEditionPage.updateFormField}
          selectedCourseEdition={courseEditionPage.selectedCourseEdition}
          semesters={courseEditionPage.semesters}
        />
      }
    />
  );
}
