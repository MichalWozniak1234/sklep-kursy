import { useCallback, useMemo, useState } from "react";

export type SortDirection = "asc" | "desc";

interface UseSortableListOptions<TItem, TSortKey extends string> {
  compareMap: Record<TSortKey, (left: TItem, right: TItem) => number>;
  filterItem?: (item: TItem) => boolean;
  initialSortDirection?: SortDirection;
  initialSortKey: TSortKey;
  items: TItem[];
  numericKeys?: readonly TSortKey[];
}

export function useSortableList<TItem, TSortKey extends string>({
  compareMap,
  filterItem,
  initialSortDirection,
  initialSortKey,
  items,
  numericKeys = [],
}: UseSortableListOptions<TItem, TSortKey>) {
  const [sortKey, setSortKey] = useState<TSortKey>(initialSortKey);
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    initialSortDirection ?? (numericKeys.includes(initialSortKey) ? "desc" : "asc")
  );

  const sortedItems = useMemo(() => {
    const filteredItems = filterItem ? items.filter(filterItem) : items;
    const direction = sortDirection === "asc" ? 1 : -1;

    return [...filteredItems].sort(
      (left, right) => compareMap[sortKey](left, right) * direction
    );
  }, [compareMap, filterItem, items, sortDirection, sortKey]);

  const handleSortChange = useCallback(
    (nextSortKey: TSortKey) => {
      if (sortKey === nextSortKey) {
        setSortDirection((currentDirection) =>
          currentDirection === "asc" ? "desc" : "asc"
        );
        return;
      }

      setSortKey(nextSortKey);
      setSortDirection(numericKeys.includes(nextSortKey) ? "desc" : "asc");
    },
    [numericKeys, sortKey]
  );

  return {
    handleSortChange,
    items: sortedItems,
    sortDirection,
    sortKey,
  };
}
