import { useEffect, useState } from "react";

export function usePickerPaging(isOpen: boolean) {
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch((previous) => {
        if (previous !== searchText) {
          setPage(1);
        }

        return searchText;
      });
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  useEffect(() => {
    if (isOpen) {
      setSearchText("");
      setDebouncedSearch("");
      setPage(1);
      return;
    }

    setPage(1);
  }, [isOpen]);

  return {
    debouncedSearch,
    page,
    searchText,
    setPage,
    setSearchText,
  };
}
