import AdminPageLayout from "@/components/common/AdminPageLayout";
import ScheduleHolidayFilters from "@/features/schedule-holidays/components/ScheduleHolidayFilters";
import ScheduleHolidayForm from "@/features/schedule-holidays/components/ScheduleHolidayForm";
import ScheduleHolidayTable from "@/features/schedule-holidays/components/ScheduleHolidayTable";
import { useScheduleHolidaysPage } from "@/features/schedule-holidays/hooks/useScheduleHolidaysPage";

export default function ScheduleHolidaysPage() {
  const page = useScheduleHolidaysPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowy dzien wolny" : "Edycja dnia wolnego"}
      listTitle="Dni wolne"
      filters={
        <ScheduleHolidayFilters
          isCreateDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onRefresh={() => void page.loadScheduleHolidays()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <ScheduleHolidayTable
          isLoading={page.isLoading}
          onSelectScheduleHoliday={page.onSelectScheduleHoliday}
          onSortChange={page.handleSortChange}
          resetToFirstPageKey={page.tableResetToFirstPageKey}
          scheduleHolidays={page.scheduleHolidays}
          selectedScheduleHolidayId={page.selectedScheduleHolidayId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
        />
      }
      details={
        <ScheduleHolidayForm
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
