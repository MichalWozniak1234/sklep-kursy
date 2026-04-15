import AdminPageLayout from "@/components/common/AdminPageLayout";
import LecturerFilters from "@/features/lecturers/components/LecturerFilters";
import LecturerForm from "@/features/lecturers/components/LecturerForm";
import LecturerTable from "@/features/lecturers/components/LecturerTable";
import { useLecturersPage } from "@/features/lecturers/hooks/useLecturersPage";

export default function LecturersPage() {
  const lecturerPage = useLecturersPage();

  return (
    <AdminPageLayout
      title="Panel prowadzacych"
      description="Aktualizuj baze ekspertow i utrzymuj przypisania prowadzacych do kursow."
      errorMessage={lecturerPage.errorMessage}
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
          sortMode={lecturerPage.sortKey}
          onSortModeChange={lecturerPage.handleSortChange}
          onRefresh={() => void lecturerPage.loadLecturers()}
        />
      }
      list={
        <LecturerTable
          isLoading={lecturerPage.isLoading}
          lecturers={lecturerPage.filteredLecturers}
          onSelectLecturer={lecturerPage.onSelectLecturer}
          onSortChange={lecturerPage.handleSortChange}
          selectedLecturerId={lecturerPage.selectedLecturerId}
          sortDirection={lecturerPage.sortDirection}
          sortKey={lecturerPage.sortKey}
        />
      }
      details={
        <LecturerForm
          formState={lecturerPage.formState}
          isSaving={lecturerPage.isSaving}
          onCancel={lecturerPage.handleCancel}
          onDelete={() => void lecturerPage.handleDelete()}
          onSave={() => void lecturerPage.handleSave()}
          onUpdateField={lecturerPage.updateField}
        />
      }
    />
  );
}
