import CourseFilters from "@/features/courses/components/CourseFilters";
import CourseForm from "@/features/courses/components/CourseForm";
import CourseTable from "@/features/courses/components/CourseTable";
import AdminPageLayout from "@/components/common/AdminPageLayout";
import { useCoursesPage } from "@/features/courses/hooks/useCoursesPage";

export default function CoursesPage() {
  const coursePage = useCoursesPage();

  return (
    <AdminPageLayout
      title="Panel kursow"
      description="Przegladaj oferte, aktualizuj dane kursow i przypisuj kategorie oraz prowadzacych."
      errorMessage={coursePage.errorMessage}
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
          selectedLecturerId={coursePage.selectedLecturerId}
          onSelectedLecturerIdChange={coursePage.setSelectedLecturerId}
          minPrice={coursePage.minPrice}
          onMinPriceChange={coursePage.setMinPrice}
          maxPrice={coursePage.maxPrice}
          onMaxPriceChange={coursePage.setMaxPrice}
          categories={coursePage.categories}
          lecturers={coursePage.lecturers}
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
          categories={coursePage.categories}
          formState={coursePage.formState}
          isSaving={coursePage.isSaving}
          lecturers={coursePage.lecturers}
          onCancel={coursePage.handleCancel}
          onDelete={() => void coursePage.handleDelete()}
          onSave={() => void coursePage.handleSave()}
          onUpdateField={coursePage.updateFormField}
        />
      }
    />
  );
}
