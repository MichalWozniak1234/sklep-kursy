import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { workerApi } from "@/features/workers/api/workerApi";
import type { WorkerPickerItem } from "@/features/workers/types/workerPicker";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface WorkerPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectWorker: (worker: WorkerPickerItem) => void;
  selectedWorkerId: string;
}

export default function WorkerPickerModal({
  isOpen,
  onClose,
  onSelectWorker,
  selectedWorkerId,
}: WorkerPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [workers, setWorkers] = useState<WorkerPickerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void workerApi
      .getWorkerPickerItems({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setWorkers(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading worker picker items:", error);
        if (!cancelled) {
          setWorkers(emptyPagedResult<WorkerPickerItem>().items);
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
  }, [debouncedSearch, isOpen, page]);

  const handleSelect = (worker: WorkerPickerItem) => {
    onSelectWorker(worker);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz pracownika">
      <div className="subject-filter-modal">
        <Input
          id="workerPickerModalSearch"
          label="Szukaj pracownika"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: imię, nazwisko, e-mail albo dział"
          value={searchText}
        />

        <div className="subject-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? workers.map((worker) => (
                <button
                  key={worker.id}
                  className={`subject-filter-option${
                    selectedWorkerId === String(worker.id) ? " is-selected" : ""
                  }`}
                  onClick={() => handleSelect(worker)}
                  type="button"
                >
                  <span className="subject-filter-option-title">{worker.fullName}</span>
                  <span className="subject-filter-option-meta">
                    {[worker.departmentName, worker.jobPositionName, worker.contactEmail]
                      .filter((value) => value.trim().length > 0)
                      .join(" · ") || "(brak danych)"}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && workers.length === 0 ? (
            <div className="empty-box">Brak pracowników pasujących do wyszukiwania.</div>
          ) : null}
        </div>

        <PickerPagination
          currentPage={page}
          onPageChange={setPage}
          totalCount={totalCount}
          totalPages={totalPages}
        />
      </div>
    </Modal>
  );
}
