import { useEffect, useState } from "react";

interface PaginationProps {
  currentPage: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export default function Pagination({
  currentPage,
  onPageChange,
  pageSize,
  totalItems,
  totalPages,
}: PaginationProps) {
  const [pageInput, setPageInput] = useState(String(currentPage));

  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  if (totalItems <= pageSize) {
    return null;
  }

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const commitPageChange = () => {
    const parsedPage = Number.parseInt(pageInput, 10);

    if (Number.isNaN(parsedPage)) {
      setPageInput(String(currentPage));
      return;
    }

    const nextPage = Math.min(Math.max(parsedPage, 1), totalPages);
    onPageChange(nextPage);
  };

  return (
    <div className="pagination">
      <div className="pagination-summary">
        {startItem}-{endItem} z {totalItems}
      </div>

      <div className="pagination-controls">
        <button
          className="btn btn-secondary pagination-button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          type="button"
        >
          Poprzednia
        </button>

        <span className="pagination-page-indicator">
          Strona {currentPage} z {totalPages}
        </span>

        <label className="pagination-jump">
          <span>Idz do</span>
          <input
            className="pagination-input"
            inputMode="numeric"
            onBlur={commitPageChange}
            onChange={(event) =>
              setPageInput(event.target.value.replace(/[^0-9]/g, ""))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                commitPageChange();
              }
            }}
            type="text"
            value={pageInput}
          />
        </label>

        <button
          className="btn btn-secondary pagination-button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          type="button"
        >
          Nastepna
        </button>
      </div>
    </div>
  );
}
