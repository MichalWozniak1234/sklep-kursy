import AdminPageLayout from "@/components/common/AdminPageLayout";
import ScheduleStandardBlockFilters from "@/features/schedule-standard-blocks/components/ScheduleStandardBlockFilters";
import ScheduleStandardBlockForm from "@/features/schedule-standard-blocks/components/ScheduleStandardBlockForm";
import ScheduleStandardBlockTable from "@/features/schedule-standard-blocks/components/ScheduleStandardBlockTable";
import { useScheduleStandardBlocksPage } from "@/features/schedule-standard-blocks/hooks/useScheduleStandardBlocksPage";

export default function ScheduleStandardBlocksPage() {
  const page = useScheduleStandardBlocksPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy blok godzinowy" : "Edycja bloku godzinowego"}
      listTitle="Bloki harmonogramu"
      filters={
        <ScheduleStandardBlockFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadBlocks()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <ScheduleStandardBlockTable
          blocks={page.blocks}
          isLoading={page.isLoading}
          onSelectBlock={page.onSelectBlock}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          selectedBlockId={page.selectedBlockId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <ScheduleStandardBlockForm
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
