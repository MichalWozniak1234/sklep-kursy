import type { SortDirection } from "@/hooks/useSortableList";
import type { EntityTableColumn } from "@/components/common/entityTableColumns";

interface EntityTableProps<TItem, TSortKey extends string> {
  columns: EntityTableColumn<TItem, TSortKey>[];
  emptyMessage?: string;
  getRowId: (item: TItem) => number | string;
  isLoading: boolean;
  items: TItem[];
  onSelectRow: (item: TItem) => void;
  onSortChange: (sortKey: TSortKey) => void;
  selectedRowId: number | string | null;
  sortDirection: SortDirection;
  sortKey: TSortKey;
}

export default function EntityTable<TItem, TSortKey extends string>({
  columns,
  emptyMessage = "Ladowanie...",
  getRowId,
  isLoading,
  items,
  onSelectRow,
  onSortChange,
  selectedRowId,
  sortDirection,
  sortKey,
}: EntityTableProps<TItem, TSortKey>) {
  if (isLoading) {
    return <div className="empty-box">{emptyMessage}</div>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.id}>
              {column.sortKey ? (
                <button
                  className="sort-button"
                  onClick={() => onSortChange(column.sortKey!)}
                >
                  {column.label}
                  {sortKey === column.sortKey
                    ? ` ${sortDirection === "asc" ? "^" : "v"}`
                    : ""}
                </button>
              ) : (
                column.label
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item) => {
          const rowId = getRowId(item);

          return (
            <tr
              key={rowId}
              className={selectedRowId === rowId ? "selected-row" : ""}
              onClick={() => onSelectRow(item)}
            >
              {columns.map((column) => (
                <td key={column.id}>{column.getCellValue(item)}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
