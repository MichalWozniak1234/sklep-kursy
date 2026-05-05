import EntityTable from "@/components/common/EntityTable";
import {
  sortableColumn,
  textColumn,
} from "@/components/common/entityTableColumns";
import { getUserStatusLabel } from "@/features/users/mappers/userMappers";
import type { User } from "@/features/users/types/user";
import type {
  UserSortDirection,
  UserSortKey,
} from "@/features/users/types/userForm";
import { formatDateTime } from "@/utils/format";

interface UserTableProps {
  isLoading: boolean;
  onSelectUser: (user: User) => void;
  onSortChange: (sortKey: UserSortKey) => void;
  resetToFirstPageKey: number;
  selectedUserId: string | null;
  sortDirection: UserSortDirection;
  sortKey: UserSortKey;
  users: User[];
}

const sortableColumns = [
  sortableColumn<User, UserSortKey>("id", "Id", (user) => user.id),
  sortableColumn<User, UserSortKey>("userName", "Login", (user) => user.userName),
  sortableColumn<User, UserSortKey>("email", "E-mail", (user) => user.email),
  sortableColumn<User, UserSortKey>("rolesLabel", "Role", (user) => user.rolesLabel),
  sortableColumn<User, UserSortKey>(
    "emailConfirmationLabel",
    "Potwierdzenie",
    (user) => user.emailConfirmationLabel
  ),
  sortableColumn<User, UserSortKey>("status", "Status", (user) => getUserStatusLabel(user)),
  sortableColumn<User, UserSortKey>("createDatetimeAt", "Utworzono", (user) =>
    formatDateTime(user.createDatetimeAt)
  ),
  textColumn<User, UserSortKey>("lastLoginAt", "Ostatnie logowanie", (user) =>
    formatDateTime(user.lastLoginAt)
  ),
  textColumn<User, UserSortKey>("buyerProfile", "Profil kupującego", (user) =>
    user.hasBuyerProfile ? user.buyerProfileFullName || "Tak" : "Nie"
  ),
];

export default function UserTable({
  isLoading,
  onSelectUser,
  onSortChange,
  resetToFirstPageKey,
  selectedUserId,
  sortDirection,
  sortKey,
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
      resetToFirstPageKey={resetToFirstPageKey}
      selectedRowId={selectedUserId}
      sortDirection={sortDirection}
      sortKey={sortKey}
    />
  );
}
