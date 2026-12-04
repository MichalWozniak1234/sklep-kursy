import { useEffect, useState } from "react";
import { portalScheduleApi } from "../api/portalScheduleApi";
import type { PortalScheduleFilterKind, PortalScheduleFilterOption } from "../types/portalSchedule";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface PortalScheduleFilterPickerModalProps {
  isOpen: boolean;
  kind: PortalScheduleFilterKind;
  semesterId: number;
  selectedId: number | null;
  title: string;
  onClose: () => void;
  onSelect: (option: PortalScheduleFilterOption | null) => void;
}

export default function PortalScheduleFilterPickerModal({
  isOpen,
  kind,
  semesterId,
  selectedId,
  title,
  onClose,
  onSelect,
}: PortalScheduleFilterPickerModalProps) {
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<PortalScheduleFilterOption[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setSearchText("");
    setDebouncedSearch("");
    setPage(1);
  }, [isOpen, kind, semesterId]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchText);
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  useEffect(() => {
    if (!isOpen || semesterId <= 0) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void portalScheduleApi
      .getFilterOptions({
        semesterId,
        kind,
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setItems(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch(() => {
        if (!cancelled) {
          const empty = emptyPagedResult<PortalScheduleFilterOption>();
          setItems(empty.items);
          setTotalCount(0);
          setTotalPages(0);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, isOpen, kind, page, semesterId]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="portal-schedule-picker-backdrop" onClick={onClose} role="presentation">
      <div
        className="portal-schedule-picker-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="portal-schedule-picker-modal__header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Zamknij">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <label className="portal-schedule-picker-modal__search">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Od 2 znaków…"
            type="search"
            value={searchText}
          />
        </label>

        <div className="portal-schedule-picker-modal__list">
          <button
            className={`portal-schedule-picker-option${selectedId == null ? " is-selected" : ""}`}
            onClick={() => onSelect(null)}
            type="button"
          >
            <span className="portal-schedule-picker-option__title">Wyczyść wybór</span>
            <span className="portal-schedule-picker-option__meta">Wróć do filtra „Mój”</span>
          </button>

          {isLoading ? <div className="portal-schedule-picker-empty">Ładowanie…</div> : null}

          {!isLoading
            ? items.map((item) => (
                <button
                  key={item.id}
                  className={`portal-schedule-picker-option${
                    selectedId === item.id ? " is-selected" : ""
                  }`}
                  onClick={() => onSelect(item)}
                  type="button"
                >
                  <span className="portal-schedule-picker-option__title">{item.label}</span>
                  {item.meta ? (
                    <span className="portal-schedule-picker-option__meta">{item.meta}</span>
                  ) : null}
                </button>
              ))
            : null}

          {!isLoading && items.length === 0 ? (
            <div className="portal-schedule-picker-empty">Brak wyników.</div>
          ) : null}
        </div>

        {totalCount > DEFAULT_PAGE_SIZE ? (
          <div className="portal-schedule-picker-modal__pager">
            <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} type="button">
              Poprzednia
            </button>
            <span>
              Strona {page} z {Math.max(totalPages, 1)}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((value) => value + 1)}
              type="button"
            >
              Następna
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
