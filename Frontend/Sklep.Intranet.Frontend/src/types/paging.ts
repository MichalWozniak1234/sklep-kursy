export const DEFAULT_PAGE_SIZE = 40;
export const MIN_SEARCH_LENGTH = 3;

export function toServerSearch(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length >= MIN_SEARCH_LENGTH ? trimmed : undefined;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export const emptyPagedResult = <T,>(): PagedResult<T> => ({
  items: [],
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  totalCount: 0,
  totalPages: 0,
});
