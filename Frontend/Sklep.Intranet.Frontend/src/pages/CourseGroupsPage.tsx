import AdminPageLayout from "@/components/common/AdminPageLayout";
import CourseGroupFilters from "@/features/course-groups/components/CourseGroupFilters";
import CourseGroupForm from "@/features/course-groups/components/CourseGroupForm";
import CourseGroupTable from "@/features/course-groups/components/CourseGroupTable";
import { useCourseGroupsPage } from "@/features/course-groups/hooks/useCourseGroupsPage";

export default function CourseGroupsPage() {
  const page = useCourseGroupsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowa grupa kursu" : "Edycja grupy kursu"}
      listTitle="Grupy kursow"
      filters={
        <CourseGroupFilters
          activeFilter={page.activeFilter}
          isCreateDisabled={page.isSaving}
          onActiveFilterChange={page.setActiveFilter}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadGroups()}
          onSearchTextChange={page.setSearchText}
          onSelectedCourseIdChange={page.setSelectedCourseId}
          searchText={page.searchText}
          selectedCourseId={page.selectedCourseId}
        />
      }
      list={
        <CourseGroupTable
          groups={page.filteredGroups}
          isLoading={page.isLoading}
          onPageChange={page.setPage}
          onSelectGroup={(group) => void page.onSelectGroup(group)}
          onSortChange={page.handleSortChange}
          page={page.page}
          selectedGroupId={page.selectedGroupId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          totalCount={page.totalCount}
        />
      }
      details={
        <CourseGroupForm
          assignedMemberKeys={page.assignedMemberKeys}
          detailsCourseLabel={page.detailsCourseLabel}
          formState={page.formState}
          isCreating={page.isCreating}
          isLoadingMembers={page.isLoadingMembers}
          isSaving={page.isSaving}
          linkedStudentGroups={page.linkedStudentGroups}
          memberCount={page.memberCount}
          memberPage={page.memberPage}
          memberSearchText={page.memberSearchText}
          memberTotalCount={page.memberTotalCount}
          memberTotalPages={page.memberTotalPages}
          members={page.members}
          onAddMember={(member) => void page.handleAddMember(member)}
          onApplyStudentGroups={page.handleApplyStudentGroups}
          onCancel={page.handleCancel}
          onDelete={() => void page.handleDelete()}
          onDeleteMember={(memberId) => void page.handleDeleteMember(memberId)}
          onMemberPageChange={page.setMemberPage}
          onMemberSearchTextChange={page.setMemberSearchText}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          selectedMemberKey={page.selectedMemberKey}
          setSelectedMemberKey={page.setSelectedMemberKey}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
