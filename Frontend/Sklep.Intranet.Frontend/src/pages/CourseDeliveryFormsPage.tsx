import AdminPageLayout from "@/components/common/AdminPageLayout";
import CourseDeliveryFormFilters from "@/features/course-delivery-forms/components/CourseDeliveryFormFilters";
import CourseDeliveryFormForm from "@/features/course-delivery-forms/components/CourseDeliveryFormForm";
import CourseDeliveryFormTable from "@/features/course-delivery-forms/components/CourseDeliveryFormTable";
import { useCourseDeliveryFormsPage } from "@/features/course-delivery-forms/hooks/useCourseDeliveryFormsPage";

export default function CourseDeliveryFormsPage() {
  const page = useCourseDeliveryFormsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowa forma realizacji" : "Edycja formy realizacji"}
      listTitle="Formy realizacji"
      filters={
        <CourseDeliveryFormFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadCourseDeliveryForms()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <CourseDeliveryFormTable
          courseDeliveryForms={page.courseDeliveryForms}
          isLoading={page.isLoading}
          onSelectCourseDeliveryForm={page.onSelectCourseDeliveryForm}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedCourseDeliveryFormId={page.selectedCourseDeliveryFormId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <CourseDeliveryFormForm
          formState={page.formState}
          isCreating={page.isCreating}
          isSaving={page.isSaving}
          onCancel={page.handleCancel}
          onDelete={() => void page.handleDelete()}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
