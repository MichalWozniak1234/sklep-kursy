import AdminPageLayout from "@/components/common/AdminPageLayout";
import UserFilters from "@/features/users/components/UserFilters";
import UserForm from "@/features/users/components/UserForm";
import UserTable from "@/features/users/components/UserTable";
import { useUsersPage } from "@/features/users/hooks/useUsersPage";

export default function UsersPage() {
  const userPage = useUsersPage();

  return (
    <AdminPageLayout
      title="Panel uzytkownikow"
      description="Zarzadzaj kontami systemowymi, aktywnoscia, potwierdzeniem e-maila i haslami."
      errorMessage={userPage.errorMessage}
      detailsTitle={userPage.formState.id === null ? "Nowy uzytkownik" : "Edycja uzytkownika"}
      listTitle="Uzytkownicy"
      filters={
        <UserFilters
          searchText={userPage.searchText}
          isCreateDisabled={userPage.isSaving || userPage.isChangingPassword}
          onCreate={userPage.handleCreate}
          onSearchTextChange={userPage.setSearchText}
          activityStatus={userPage.activityStatus}
          onActivityStatusChange={userPage.setActivityStatus}
          emailStatus={userPage.emailStatus}
          onEmailStatusChange={userPage.setEmailStatus}
          hasBuyerProfile={userPage.hasBuyerProfile}
          onHasBuyerProfileChange={userPage.setHasBuyerProfile}
          includeDeleted={userPage.includeDeleted}
          onIncludeDeletedChange={userPage.setIncludeDeleted}
          onRefresh={() => void userPage.loadUsers()}
        />
      }
      list={
        <UserTable
          users={userPage.filteredUsers}
          isLoading={userPage.isLoading}
          onSelectUser={userPage.handleSelectUser}
          onSortChange={userPage.handleSortChange}
          selectedUserId={userPage.selectedUserId}
          sortDirection={userPage.sortDirection}
          sortKey={userPage.sortKey}
        />
      }
      details={
        <UserForm
          activeTab={userPage.activeTab}
          formState={userPage.formState}
          isChangingPassword={userPage.isChangingPassword}
          isSaving={userPage.isSaving}
          onActivate={() => void userPage.handleActivate()}
          onCancel={userPage.handleCancel}
          onConfirmEmail={() => void userPage.handleConfirmEmail()}
          onDeactivate={() => void userPage.handleDeactivate()}
          onDelete={() => void userPage.handleDelete()}
          onRestore={() => void userPage.handleRestore()}
          onSave={() => void userPage.handleSave()}
          onSetPassword={() => void userPage.handleSetPassword()}
          onTabChange={userPage.setActiveTab}
          onUnconfirmEmail={() => void userPage.handleUnconfirmEmail()}
          onUpdateField={userPage.updateField}
          selectedUser={userPage.selectedUser}
        />
      }
    />
  );
}
