import AdminPageLayout from "@/components/common/AdminPageLayout";
import EnrollmentFilters from "@/features/enrollments/components/EnrollmentFilters";
import EnrollmentForm from "@/features/enrollments/components/EnrollmentForm";
import EnrollmentTable from "@/features/enrollments/components/EnrollmentTable";
import { useEnrollmentsPage } from "@/features/enrollments/hooks/useEnrollmentsPage";

export default function EnrollmentsPage() {
  const enrollmentPage = useEnrollmentsPage();

  return (
    <AdminPageLayout
      errorMessage={enrollmentPage.errorMessage}
      detailsTitle="Szczegóły zapisu"
      listTitle="Zapisy"
      filters={
        <EnrollmentFilters
          searchText={enrollmentPage.searchText}
          onSearchTextChange={enrollmentPage.setSearchText}
          status={enrollmentPage.statusFilter}
          onStatusChange={enrollmentPage.setStatusFilter}
          buyerId={enrollmentPage.buyerFilter}
          onBuyerIdChange={enrollmentPage.setBuyerFilter}
          subjectId={enrollmentPage.subjectFilter}
          onSubjectIdChange={enrollmentPage.setSubjectFilter}
          semester={enrollmentPage.semesterFilter}
          semesters={enrollmentPage.semesters}
          onSemesterChange={enrollmentPage.setSemesterFilter}
          onRefresh={() => void enrollmentPage.loadEnrollments()}
        />
      }
      list={
        <EnrollmentTable
          enrollments={enrollmentPage.filteredEnrollments}
          isLoading={enrollmentPage.isLoading}
          onSelectEnrollment={enrollmentPage.onSelectEnrollment}
          onSortChange={enrollmentPage.handleSortChange}
          onPageChange={enrollmentPage.setPage}
          page={enrollmentPage.page}
          selectedEnrollmentId={enrollmentPage.selectedEnrollmentId}
          sortDirection={enrollmentPage.sortDirection}
          sortKey={enrollmentPage.sortKey}
          totalCount={enrollmentPage.totalCount}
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

