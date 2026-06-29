import AdminPageLayout from "@/components/common/AdminPageLayout";
import StudentGroupFilters from "@/features/student-groups/components/StudentGroupFilters";
import StudentGroupForm from "@/features/student-groups/components/StudentGroupForm";
import StudentGroupTable from "@/features/student-groups/components/StudentGroupTable";
import { useStudentGroupsPage } from "@/features/student-groups/hooks/useStudentGroupsPage";

export default function StudentGroupsPage() {
  const page = useStudentGroupsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowa grupa studentow" : "Edycja grupy"}
      listTitle="Grupy studentow"
      filters={
        <StudentGroupFilters
          activeFilter={page.activeFilter}
          isCreateDisabled={page.isSaving}
          onActiveFilterChange={page.setActiveFilter}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadGroups()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <StudentGroupTable
          groups={page.filteredGroups}
          isLoading={page.isLoading}
          onSelectGroup={(group) => void page.onSelectGroup(group)}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedGroupId={page.selectedGroupId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <StudentGroupForm
          formState={page.formState}
          isCreating={page.isCreating}
          isSaving={page.isSaving}
          memberPickerItems={page.memberPickerItems}
          members={page.members}
          onAddMember={(studentProfileId) => void page.handleAddMember(studentProfileId)}
          onCancel={page.handleCancel}
          onDelete={() => void page.handleDelete()}
          onDeleteMember={(memberId) => void page.handleDeleteMember(memberId)}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          selectedStudentProfileId={page.selectedStudentProfileId}
          setSelectedStudentProfileId={page.setSelectedStudentProfileId}
          studyPlanOptions={page.studyPlanOptions}
          specializationOptions={page.specializationOptions}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
