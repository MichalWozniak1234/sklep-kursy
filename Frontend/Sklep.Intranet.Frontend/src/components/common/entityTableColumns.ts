import type { ReactNode } from "react";

export interface EntityTableColumn<TItem, TSortKey extends string> {
  id: string;
  getCellValue: (item: TItem) => ReactNode;
  label: string;
  sortKey?: TSortKey;
}

export function textColumn<TItem, TSortKey extends string>(
  id: string,
  label: string,
  getCellValue: (item: TItem) => ReactNode
): EntityTableColumn<TItem, TSortKey> {
  return {
    id,
    getCellValue,
    label,
  };
}

export function sortableColumn<TItem, TSortKey extends string>(
  sortKey: TSortKey,
  label: string,
  getCellValue: (item: TItem) => ReactNode
): EntityTableColumn<TItem, TSortKey> {
  return {
    id: sortKey,
    getCellValue,
    label,
    sortKey,
  };
}
