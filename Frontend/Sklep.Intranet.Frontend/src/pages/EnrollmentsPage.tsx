import AdminPageLayout from "@/components/common/AdminPageLayout";
import EnrollmentFilters from "@/features/enrollments/components/EnrollmentFilters";
import EnrollmentForm from "@/features/enrollments/components/EnrollmentForm";
import EnrollmentTable from "@/features/enrollments/components/EnrollmentTable";
import { useEnrollmentsPage } from "@/features/enrollments/hooks/useEnrollmentsPage";

export default function EnrollmentsPage() {
  const enrollmentPage = useEnrollmentsPage();

  return (
    <AdminPageLayout
      title="Panel zapisow"
      description="Przegladaj zapisy na kursy i zmieniaj ich status."
      errorMessage={enrollmentPage.errorMessage}
      detailsTitle="Szczegoly zapisu"
      listTitle="Zapisy"
      filters={
        <EnrollmentFilters
          searchText={enrollmentPage.searchText}
          onSearchTextChange={enrollmentPage.setSearchText}
          status={enrollmentPage.statusFilter}
          onStatusChange={enrollmentPage.setStatusFilter}
          buyerId={enrollmentPage.buyerFilter}
          onBuyerIdChange={enrollmentPage.setBuyerFilter}
          courseId={enrollmentPage.courseFilter}
          onCourseIdChange={enrollmentPage.setCourseFilter}
          buyers={enrollmentPage.buyers}
          courses={enrollmentPage.courses}
          onRefresh={() => void enrollmentPage.loadEnrollments()}
        />
      }
      list={
        <EnrollmentTable
          enrollments={enrollmentPage.filteredEnrollments}
          isLoading={enrollmentPage.isLoading}
          onSelectEnrollment={enrollmentPage.onSelectEnrollment}
          onSortChange={enrollmentPage.handleSortChange}
          selectedEnrollmentId={enrollmentPage.selectedEnrollmentId}
          sortDirection={enrollmentPage.sortDirection}
          sortKey={enrollmentPage.sortKey}
        />
      }
      details={
        <EnrollmentForm
          formState={enrollmentPage.formState}
          isUpdatingStatus={enrollmentPage.isUpdatingStatus}
          onUpdateField={enrollmentPage.updateField}
          onUpdateStatus={() => void enrollmentPage.handleUpdateStatus()}
          selectedEnrollment={enrollmentPage.selectedEnrollment}
        />
      }
    />
  );
}
