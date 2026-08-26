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
          subjects={coursePage.subjectFilterItems}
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
          onSelectCourse={coursePage.onSelectCourse}
          onSortChange={coursePage.handleSortChange}
          resetToFirstPageKey={coursePage.tableResetToFirstPageKey}
          selectedCourseId={coursePage.selectedCourseId}
          sortDirection={coursePage.sortDirection}
          sortKey={coursePage.sortKey}
        />
      }
      details={
        <CourseForm
          activeTab={coursePage.activeTab}
          deliveryModes={coursePage.deliveryModes}
          subjects={coursePage.subjects}
          formState={coursePage.formState}
          isCreating={coursePage.isCreating}
          isSaving={coursePage.isSaving}
          isUploadingImage={coursePage.isUploadingImage}
          isDeletingImage={coursePage.isDeletingImage}
          isGeneratingAiImage={coursePage.isGeneratingAiImage}
          isLoadingImageLibrary={coursePage.isLoadingImageLibrary}
          isSelectingImageFromLibrary={coursePage.isSelectingImageFromLibrary}
          isRandomizingImage={coursePage.isRandomizingImage}
          imageLibraryItems={coursePage.imageLibraryItems}
          imageUploadError={coursePage.imageUploadError}
          lecturers={coursePage.lecturers}
          onCancel={coursePage.handleCancel}
          onDelete={() => void coursePage.handleDelete()}
          onDeleteImage={() => void coursePage.handleDeleteImage()}
          onGenerateAiImage={() => void coursePage.handleGenerateAiImage()}
          onLoadImageLibrary={(categoryId) => void coursePage.loadCourseImageLibrary(categoryId)}
          onRandomizeImage={() => void coursePage.handleRandomizeImage()}
          onSave={() => void coursePage.handleSave()}
          onSelectImageFromLibrary={(imageId) =>
            void coursePage.handleSelectImageFromLibrary(imageId)
          }
          onUploadImage={(file) => void coursePage.handleUploadImage(file)}
          onTabChange={coursePage.setActiveTab}
          onAddDeliveryLecturer={coursePage.addDeliveryLecturer}
          onRemoveDeliveryLecturer={coursePage.removeDeliveryLecturer}
          onUpdateDeliveryLecturerField={coursePage.updateDeliveryLecturerField}
          onUpdateField={coursePage.updateFormField}
          selectedCourse={coursePage.selectedCourse}
          semesters={coursePage.semesters}
          validationErrors={coursePage.validationErrors}
        />
      }
    />
  );
}
