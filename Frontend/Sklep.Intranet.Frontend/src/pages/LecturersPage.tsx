import AdminPageLayout from "@/components/common/AdminPageLayout";
import LecturerFilters from "@/features/lecturers/components/LecturerFilters";
import LecturerForm from "@/features/lecturers/components/LecturerForm";
import LecturerTable from "@/features/lecturers/components/LecturerTable";
import { useLecturersPage } from "@/features/lecturers/hooks/useLecturersPage";

export default function LecturersPage() {
  const lecturerPage = useLecturersPage();

  return (
    <AdminPageLayout
      errorMessage={lecturerPage.errorMessage}
      successMessage={lecturerPage.successMessage}
      detailsTitle={lecturerPage.formState.id === null ? "Nowy prowadzacy" : "Edycja prowadzacego"}
      listTitle="Prowadzacy"
      filters={
        <LecturerFilters
          searchText={lecturerPage.searchText}
          isCreateDisabled={lecturerPage.isSaving}
          onCreate={lecturerPage.handleCreate}
          onSearchTextChange={lecturerPage.setSearchText}
          firstNameText={lecturerPage.firstNameText}
          onFirstNameTextChange={lecturerPage.setFirstNameText}
          lastNameText={lecturerPage.lastNameText}
          onLastNameTextChange={lecturerPage.setLastNameText}
          lecturerTitles={lecturerPage.lecturerTitles}
          onTitleFilterChange={lecturerPage.setTitleFilter}
          onRefresh={() => void lecturerPage.loadLecturers()}
          titleFilter={lecturerPage.titleFilter}
        />
      }
      list={
        <LecturerTable
          isLoading={lecturerPage.isLoading}
          lecturers={lecturerPage.filteredLecturers}
          onPageChange={lecturerPage.setPage}
          onSelectLecturer={lecturerPage.onSelectLecturer}
          onSortChange={lecturerPage.handleSortChange}
          page={lecturerPage.page}
          selectedLecturerId={lecturerPage.selectedLecturerId}
          sortDirection={lecturerPage.sortDirection}
          sortKey={lecturerPage.sortKey}
          totalCount={lecturerPage.totalCount}
        />
      }
      details={
        <LecturerForm
          formState={lecturerPage.formState}
          isCreating={lecturerPage.isCreating}
          isSaving={lecturerPage.isSaving}
          lecturerTitles={lecturerPage.lecturerTitles}
          onCancel={lecturerPage.handleCancel}
          onDelete={() => void lecturerPage.handleDelete()}
          onSave={() => void lecturerPage.handleSave()}
          onSelectLinkedWorker={lecturerPage.handleSelectLinkedWorker}
          onUpdateField={lecturerPage.updateField}
          validationErrors={lecturerPage.validationErrors}
        />
      }
    />
  );
}
