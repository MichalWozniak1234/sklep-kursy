import AdminPageLayout from "@/components/common/AdminPageLayout";
import RoomFilters from "@/features/rooms/components/RoomFilters";
import RoomForm from "@/features/rooms/components/RoomForm";
import RoomTable from "@/features/rooms/components/RoomTable";
import { useRoomsPage } from "@/features/rooms/hooks/useRoomsPage";

export default function RoomsPage() {
  const page = useRoomsPage();

  return (
    <AdminPageLayout
      errorMessage={page.errorMessage}
      successMessage={page.successMessage}
      detailsTitle={page.formState.id === null ? "Nowa sala" : "Edycja sali"}
      listTitle="Sale"
      filters={
        <RoomFilters
          isCreateDisabled={page.isSaving}
          isNormalizeDisabled={page.isSaving}
          onCreate={page.handleCreate}
          onNormalizeSortOrder={() => void page.handleNormalizeSortOrder()}
          onRefresh={() => void page.loadRooms()}
          onSearchTextChange={page.setSearchText}
          searchText={page.searchText}
        />
      }
      list={
        <RoomTable
          isLoading={page.isLoading}
          onPageChange={page.setPage}
          onSelectRoom={page.onSelectRoom}
          onSortChange={page.handleSortChange}
          page={page.page}
          rooms={page.rooms}
          selectedRoomId={page.selectedRoomId}
          sortDirection={page.sortDirection}
          sortKey={page.sortKey}
          totalCount={page.totalCount}
        />
      }
      details={
        <RoomForm
          formState={page.formState}
          isCreating={page.isCreating}
          isSaving={page.isSaving}
          onCancel={page.handleCancel}
          onDelete={() => void page.handleDelete()}
          onMoveSortDown={() => void page.handleMoveSortDown()}
          onMoveSortUp={() => void page.handleMoveSortUp()}
          onSave={() => void page.handleSave()}
          onUpdateField={page.updateField}
          validationErrors={page.validationErrors}
        />
      }
    />
  );
}
