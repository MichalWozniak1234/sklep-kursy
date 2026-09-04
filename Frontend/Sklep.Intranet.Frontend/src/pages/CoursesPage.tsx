import AdminPageLayout from "@/components/common/AdminPageLayout";
import CourseFilters from "@/features/courses/components/CourseFilters";
import CourseForm from "@/features/courses/components/CourseForm";
import CourseTable from "@/features/courses/components/CourseTable";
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
          activeFilter={coursePage.activeFilter}
          isCreateDisabled={coursePage.isSaving}
          isSyncDisabled={coursePage.isSaving}
          onActiveFilterChange={coursePage.setActiveFilter}
          onCreate={coursePage.handleCreate}
          onRefresh={() => void coursePage.loadCourses()}
          onSyncStatuses={() => void coursePage.handleSyncStatuses()}
          onSearchTextChange={coursePage.setSearchText}
          onSelectedSubjectIdChange={coursePage.setSelectedSubjectId}
          onSelectedSemesterIdChange={coursePage.setSelectedSemesterId}
          onSelectedStatusChange={coursePage.setSelectedStatus}
          searchText={coursePage.searchText}
          selectedSubjectId={coursePage.selectedSubjectId}
          selectedSemesterId={coursePage.selectedSemesterId}
          selectedStatus={coursePage.selectedStatus}
          semesters={coursePage.semesters}
        />
      }
      list={
        <CourseTable
          courses={coursePage.courses}
          isLoading={coursePage.isLoading}
          onPageChange={coursePage.setPage}
          onSelectCourse={coursePage.onSelectCourse}
          onSortChange={coursePage.handleSortChange}
          page={coursePage.page}
          selectedCourseId={coursePage.selectedCourseId}
          sortDirection={coursePage.sortDirection}
          sortKey={coursePage.sortKey}
          totalCount={coursePage.totalCount}
        />
      }
      details={
        <CourseForm
          activeTab={coursePage.activeTab}
          deliveryModes={coursePage.deliveryModes}
          formState={coursePage.formState}
          isCreating={coursePage.isCreating}
          isSaving={coursePage.isSaving}
          isUploadingImage={coursePage.isUploadingImage}
          isDeletingImage={coursePage.isDeletingImage}
          isGeneratingAiImage={coursePage.isGeneratingAiImage}
          isSelectingImageFromLibrary={coursePage.isSelectingImageFromLibrary}
          isRandomizingImage={coursePage.isRandomizingImage}
          imageUploadError={coursePage.imageUploadError}
          onCancel={coursePage.handleCancel}
          onDelete={() => void coursePage.handleDelete()}
          onDeleteImage={() => void coursePage.handleDeleteImage()}
          onGenerateAiImage={() => void coursePage.handleGenerateAiImage()}
          onRandomizeImage={() => void coursePage.handleRandomizeImage()}
          onSave={() => void coursePage.handleSave()}
          onSelectImageFromLibrary={(imageId) =>
            void coursePage.handleSelectImageFromLibrary(imageId)
          }
          onUploadImage={(file) => void coursePage.handleUploadImage(file)}
          onTabChange={coursePage.setActiveTab}
          onAddDeliveryLecturer={coursePage.addDeliveryLecturer}
          onRemoveDeliveryLecturer={coursePage.removeDeliveryLecturer}
          onSelectMainLecturer={coursePage.onSelectMainLecturer}
          onSelectSubject={coursePage.onSelectSubject}
          onUpdateDeliveryLecturerField={coursePage.updateDeliveryLecturerField}
          onUpdateField={coursePage.updateFormField}
          selectedCourse={coursePage.selectedCourse}
          selectedSubject={coursePage.selectedSubject}
          semesters={coursePage.semesters}
          validationErrors={coursePage.validationErrors}
        />
      }
    />
  );
}
