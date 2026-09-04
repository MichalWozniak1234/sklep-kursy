import EntityTable from "@/components/common/EntityTable";
import {
  sortableColumn,
  textColumn,
} from "@/components/common/entityTableColumns";
import { getUserStatusLabel } from "@/features/users/mappers/userMappers";
import type { UserListItem } from "@/features/users/types/user";
import type {
  UserSortDirection,
  UserSortKey,
} from "@/features/users/types/userForm";
import { formatDateTime } from "@/utils/format";

interface UserTableProps {
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectUser: (user: UserListItem) => void;
  onSortChange: (sortKey: UserSortKey) => void;
  page: number;
  selectedUserId: string | null;
  sortDirection: UserSortDirection;
  sortKey: UserSortKey;
  totalCount: number;
  users: UserListItem[];
}

const sortableColumns = [
  sortableColumn<UserListItem, UserSortKey>("id", "Id", (user) => user.id),
  sortableColumn<UserListItem, UserSortKey>("userName", "Login", (user) => user.userName),
  sortableColumn<UserListItem, UserSortKey>("email", "E-mail", (user) => user.email),
  sortableColumn<UserListItem, UserSortKey>("rolesLabel", "Role", (user) => user.rolesLabel),
  sortableColumn<UserListItem, UserSortKey>(
    "emailConfirmationLabel",
    "Potwierdzenie",
    (user) => user.emailConfirmationLabel
  ),
  sortableColumn<UserListItem, UserSortKey>("status", "Status", (user) => getUserStatusLabel(user)),
  sortableColumn<UserListItem, UserSortKey>("createDatetimeAt", "Utworzono", (user) =>
    formatDateTime(user.createDatetimeAt)
  ),
  textColumn<UserListItem, UserSortKey>("lastLoginAt", "Ostatnie logowanie", (user) =>
    formatDateTime(user.lastLoginAt)
  ),
  textColumn<UserListItem, UserSortKey>("buyerProfile", "Profil kupujacego", (user) =>
    user.hasBuyerProfile ? user.buyerProfileFullName || "Tak" : "Nie"
  ),
];

export default function UserTable({
  isLoading,
  onPageChange,
  onSelectUser,
  onSortChange,
  page,
  selectedUserId,
  sortDirection,
  sortKey,
  totalCount,
  users,
}: UserTableProps) {
  return (
    <EntityTable
      columns={sortableColumns}
      getRowId={(user) => user.id}
      isLoading={isLoading}
      items={users}
      onSelectRow={onSelectUser}
      onSortChange={onSortChange}
      onServerPageChange={onPageChange}
      selectedRowId={selectedUserId}
      serverPage={page}
      serverTotalItems={totalCount}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
