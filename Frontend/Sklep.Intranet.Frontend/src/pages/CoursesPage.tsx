import CourseFilters from "@/features/courses/components/CourseFilters";
import CourseForm from "@/features/courses/components/CourseForm";
import CourseTable from "@/features/courses/components/CourseTable";
import AdminPageLayout from "@/components/common/AdminPageLayout";
import { useCoursesPage } from "@/features/courses/hooks/useCoursesPage";

export default function CoursesPage() {
  const coursePage = useCoursesPage();

  return (
    <AdminPageLayout
      errorMessage={coursePage.errorMessage}
      successMessage={coursePage.successMessage}
      detailsTitle={coursePage.formState.id === null ? "Nowy kurs" : "Edycja kursu"}
      listTitle="Kursy"
      filters={
        <CourseFilters
          searchText={coursePage.searchText}
          isCreateDisabled={coursePage.isSaving}
          onCreate={coursePage.handleCreate}
          onSearchTextChange={coursePage.setSearchText}
          selectedCategoryId={coursePage.selectedCategoryId}
          onSelectedCategoryIdChange={coursePage.setSelectedCategoryId}
          promotionFilter={coursePage.promotionFilter}
          onPromotionFilterChange={coursePage.setPromotionFilter}
          categories={coursePage.categories}
          onRefresh={() => void coursePage.loadCourses()}
        />
      }
      list={
        <CourseTable
          courses={coursePage.filteredCourses}
          isLoading={coursePage.isLoading}
          onSelectCourse={coursePage.onSelectCourse}
          onSortChange={coursePage.handleSortChange}
          selectedCourseId={coursePage.selectedCourseId}
          sortDirection={coursePage.sortDirection}
          sortKey={coursePage.sortKey}
        />
      }
      details={
        <CourseForm
          activeTab={coursePage.activeTab}
          categories={coursePage.categories}
          formState={coursePage.formState}
          isCreating={coursePage.isCreating}
          isSaving={coursePage.isSaving}
          onCancel={coursePage.handleCancel}
          onDelete={() => void coursePage.handleDelete()}
          onSave={() => void coursePage.handleSave()}
          onTabChange={coursePage.setActiveTab}
          onUpdateField={coursePage.updateFormField}
          selectedCourse={coursePage.selectedCourse}
          validationErrors={coursePage.validationErrors}
        />
      }
    />
  );
}
