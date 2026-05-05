import AdminPageLayout from "@/components/common/AdminPageLayout";
import LecturerTitleFilters from "@/features/lecturer-titles/components/LecturerTitleFilters";
import LecturerTitleForm from "@/features/lecturer-titles/components/LecturerTitleForm";
import LecturerTitleTable from "@/features/lecturer-titles/components/LecturerTitleTable";
import { useLecturerTitlesPage } from "@/features/lecturer-titles/hooks/useLecturerTitlesPage";

export default function LecturerTitlesPage() {
  const page = useLecturerTitlesPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy tytul prowadzacego" : "Edycja tytulu prowadzacego"}
      listTitle="Tytuly prowadzacych"
      filters={
        <LecturerTitleFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadLecturerTitles()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <LecturerTitleTable
          isLoading={page.isLoading}
          lecturerTitles={page.lecturerTitles}
          onSelectLecturerTitle={page.onSelectLecturerTitle}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedLecturerTitleId={page.selectedLecturerTitleId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <LecturerTitleForm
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
