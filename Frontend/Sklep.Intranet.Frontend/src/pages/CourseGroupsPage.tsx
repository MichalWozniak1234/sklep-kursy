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
          courses={page.courses}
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
          onSelectGroup={(group) => void page.onSelectGroup(group)}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedGroupId={page.selectedGroupId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <CourseGroupForm
          courses={page.courses}
          formState={page.formState}
          isCreating={page.isCreating}
          isSaving={page.isSaving}
          memberPickerItems={page.memberPickerItems}
          members={page.members}
          onAddMember={(userId) => void page.handleAddMember(userId)}
          onCancel={page.handleCancel}
          onDelete={() => void page.handleDelete()}
          onDeleteMember={(memberId) => void page.handleDeleteMember(memberId)}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          selectedUserId={page.selectedUserId}
          setSelectedUserId={page.setSelectedUserId}
          studentGroups={page.studentGroups}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
