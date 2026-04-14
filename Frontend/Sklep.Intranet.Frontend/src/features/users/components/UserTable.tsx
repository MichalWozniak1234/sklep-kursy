import { getUserStatusLabel } from "@/features/users/mappers/userMappers";
import type { User } from "@/features/users/types/user";
import type {
  UserSortDirection,
  UserSortKey,
} from "@/features/users/types/userForm";

interface UserTableProps {
  isLoading: boolean;
  onSelectUser: (user: User) => void;
  onSortChange: (sortKey: UserSortKey) => void;
  selectedUserId: number | null;
  sortDirection: UserSortDirection;
  sortKey: UserSortKey;
  users: User[];
}

const sortableColumns: { key: UserSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "userName", label: "Login" },
  { key: "email", label: "E-mail" },
  { key: "emailConfirmationLabel", label: "Potwierdzenie" },
  { key: "status", label: "Status" },
];

export default function UserTable({
  isLoading,
  onSelectUser,
  onSortChange,
  selectedUserId,
  sortDirection,
  sortKey,
  users,
}: UserTableProps) {
  if (isLoading) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          {sortableColumns.map((column) => (
            <th key={column.key}>
              <button className="sort-button" onClick={() => onSortChange(column.key)}>
                {column.label}
                {sortKey === column.key
                  ? ` ${sortDirection === "asc" ? "^" : "v"}`
                  : ""}
              </button>
            </th>
          ))}
          <th>Ostatnie logowanie</th>
          <th>Profil kupujacego</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr
            key={user.id}
            className={selectedUserId === user.id ? "selected-row" : ""}
            onClick={() => onSelectUser(user)}
          >
            <td>{user.id}</td>
            <td>{user.userName}</td>
            <td>{user.email}</td>
            <td>{user.emailConfirmationLabel}</td>
            <td>{getUserStatusLabel(user)}</td>
            <td>{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "-"}</td>
            <td>{user.hasBuyerProfile ? user.buyerProfileFullName || "Tak" : "Nie"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
