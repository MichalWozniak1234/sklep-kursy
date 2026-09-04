import AdminPageLayout from "@/components/common/AdminPageLayout";
import CourseImageLibraryDetails from "@/features/course-image-library/components/CourseImageLibraryDetails";
import CourseImageLibraryFilters from "@/features/course-image-library/components/CourseImageLibraryFilters";
import CourseImageLibraryGrid from "@/features/course-image-library/components/CourseImageLibraryGrid";
import { useCourseImageLibraryPage } from "@/features/course-image-library/hooks/useCourseImageLibraryPage";

export default function CourseImageLibraryPage() {
  const page = useCourseImageLibraryPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle="Szczegoly zdjecia"
      listTitle="Galeria zdjec kursow"
      filters={
        <CourseImageLibraryFilters
          categories={page.categories}
          isUploading={page.isUploading}
          onRefresh={() => void page.loadImages()}
          onSearchTextChange={page.setSearchText}
          onSelectedCategoryIdChange={page.setSelectedCategoryId}
          onUpload={(file, categoryId) => void page.handleUpload(file, categoryId)}
          searchText={page.searchText}
          selectedCategoryId={page.selectedCategoryId}
        />
      }
      list={
        <CourseImageLibraryGrid
          images={page.images}
          isLoading={page.isLoading}
          onPageChange={page.setPage}
          onSelectImage={page.setSelectedImage}
          page={page.page}
          selectedImageId={page.selectedImage?.id ?? null}
          totalCount={page.totalCount}
        />
      }
      details={
        <CourseImageLibraryDetails
          categories={page.categories}
          image={page.selectedImage}
          isSaving={page.isSaving}
          onDelete={() => void page.handleDelete()}
          onSave={(categoryId, isActive) => void page.handleSave(categoryId, isActive)}
        />
      }
    />
  );
}
