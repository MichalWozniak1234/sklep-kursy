import type { Buyer } from "@/features/buyers/types/buyer";
import type {
  BuyerSortDirection,
  BuyerSortKey,
} from "@/features/buyers/types/buyerForm";

interface BuyerTableProps {
  buyers: Buyer[];
  isLoading: boolean;
  onSelectBuyer: (buyer: Buyer) => void;
  onSortChange: (sortKey: BuyerSortKey) => void;
  selectedBuyerId: number | null;
  sortDirection: BuyerSortDirection;
  sortKey: BuyerSortKey;
}

const sortableColumns: { key: BuyerSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "fullName", label: "Kupujacy" },
  { key: "email", label: "E-mail" },
  { key: "city", label: "Miasto" },
  { key: "status", label: "Status" },
  { key: "orderCount", label: "Zamowienia" },
];

export default function BuyerTable({
  buyers,
  isLoading,
  onSelectBuyer,
  onSortChange,
  selectedBuyerId,
  sortDirection,
  sortKey,
}: BuyerTableProps) {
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
        </tr>
      </thead>
      <tbody>
        {buyers.map((buyer) => (
          <tr
            key={buyer.id}
            className={selectedBuyerId === buyer.id ? "selected-row" : ""}
            onClick={() => onSelectBuyer(buyer)}
          >
            <td>{buyer.id}</td>
            <td>{buyer.fullName}</td>
            <td>{buyer.email}</td>
            <td>{buyer.city || "-"}</td>
            <td>{buyer.status}</td>
            <td>{buyer.orderCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
