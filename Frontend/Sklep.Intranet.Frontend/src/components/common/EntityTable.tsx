import { useMemo, useState } from "react";
import Pagination from "@/components/common/Pagination";
import type { SortDirection } from "@/hooks/useSortableList";
import type { EntityTableColumn } from "@/components/common/entityTableColumns";
import { DEFAULT_PAGE_SIZE } from "@/types/paging";

export const PAGE_SIZE = DEFAULT_PAGE_SIZE;

interface EntityTableProps<TItem, TSortKey extends string> {
  columns: EntityTableColumn<TItem, TSortKey>[];
  emptyMessage?: string;
  getRowClassName?: (item: TItem) => string | undefined;
  getRowId: (item: TItem) => number | string;
  isLoading: boolean;
  items: TItem[];
  onSelectRow: (item: TItem) => void;
  onSortChange: (sortKey: TSortKey) => void;
  resetToFirstPageKey?: number;
  selectedRowId: number | string | null;
  sortDirection: SortDirection;
  sortKey: TSortKey;
  /** Gdy podane, pager steruje serwerem: `items` to już tylko bieżąca strona. */
  serverPage?: number;
  serverTotalItems?: number;
  onServerPageChange?: (page: number) => void;
}

export default function EntityTable<TItem, TSortKey extends string>({
  columns,
  emptyMessage = "Ładowanie...",
  getRowClassName,
  getRowId,
  isLoading,
  items,
  onSelectRow,
  onSortChange,
  resetToFirstPageKey,
  selectedRowId,
  sortDirection,
  sortKey,
  serverPage,
  serverTotalItems,
  onServerPageChange,
}: EntityTableProps<TItem, TSortKey>) {
  const isServerPaged = serverTotalItems != null && onServerPageChange != null;
  const [pageState, setPageState] = useState<{
    page: number;
    resetKey: number | null;
  }>({
    page: 1,
    resetKey: null,
  });

  const totalItems = isServerPaged ? serverTotalItems : items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const currentResetKey = resetToFirstPageKey ?? null;
  const clientPage = pageState.resetKey === currentResetKey ? pageState.page : 1;
  const currentPage = isServerPaged ? (serverPage ?? 1) : clientPage;
  const safePage = Math.min(Math.max(currentPage, 1), totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pagedItems = isServerPaged ? items : items.slice(startIndex, startIndex + PAGE_SIZE);
  const handlePageChange = useMemo(
    () => (nextPage: number) => {
      const nextSafePage = Math.min(Math.max(nextPage, 1), totalPages);
      if (isServerPaged) {
        onServerPageChange(nextSafePage);
        return;
      }

      setPageState({
        page: nextSafePage,
        resetKey: currentResetKey,
      });
    },
    [currentResetKey, isServerPaged, onServerPageChange, totalPages]
  );

  if (isLoading) {
    return <div className="empty-box">{emptyMessage}</div>;
  }

  if (items.length === 0) {
    return <div className="empty-box">Brak rekordów do wyświetlenia.</div>;
  }

  return (
    <div className="entity-table-wrapper">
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
          {pagedItems.map((item) => {
            const rowId = getRowId(item);

            return (
              <tr
                key={rowId}
                className={[selectedRowId === rowId ? "selected-row" : "", getRowClassName?.(item)]
                  .filter(Boolean)
                  .join(" ")}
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

      <Pagination
        currentPage={safePage}
        onPageChange={handlePageChange}
        pageSize={PAGE_SIZE}
        totalItems={totalItems}
        totalPages={totalPages}
      />
    </div>
  );
}
