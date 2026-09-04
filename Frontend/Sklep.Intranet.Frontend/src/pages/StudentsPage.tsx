import AdminPageLayout from "@/components/common/AdminPageLayout";
import StudentFilters from "@/features/students/components/StudentFilters";
import StudentForm from "@/features/students/components/StudentForm";
import StudentTable from "@/features/students/components/StudentTable";
import { useStudentsPage } from "@/features/students/hooks/useStudentsPage";

export default function StudentsPage() {
  const page = useStudentsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy student" : "Edycja studenta"}
      listTitle="Studenci"
      filters={
        <StudentFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadStudents()}
          onSearchTextChange={page.setSearchText}
          onStatusFilterChange={page.setStatusFilter}
          onStudyModeFilterChange={page.setStudyModeFilter}
          searchText={page.searchText}
          statusFilter={page.statusFilter}
          studyModeFilter={page.studyModeFilter}
        />
      }
      list={
        <StudentTable
          students={page.filteredStudents}
          isLoading={page.isLoading}
          onPageChange={page.setPage}
          onSelectStudent={(student) => void page.handleSelectStudent(student)}
          onSortChange={page.handleSortChange}
          page={page.page}
          selectedStudentId={page.selectedStudentId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          totalCount={page.totalCount}
        />
      }
      details={
        <StudentForm
          formState={page.formState}
          isCreating={page.isCreating}
          isSaving={page.isSaving}
          onCancel={page.handleCancel}
          onDelete={() => void page.handleDelete()}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          selectedStudent={page.selectedStudent}
          studyPlanOptions={page.studyPlanOptions}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
