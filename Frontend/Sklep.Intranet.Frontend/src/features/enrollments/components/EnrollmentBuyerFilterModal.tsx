import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { buyerApi } from "@/features/buyers/api/buyerApi";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface EnrollmentBuyerFilterModalProps {
  allowClear?: boolean;
  clearLabel?: string;
  clearMeta?: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectBuyer: (buyer: BuyerPickerItem | null) => void;
  selectedBuyerId: string;
}

export default function EnrollmentBuyerFilterModal({
  allowClear = false,
  clearLabel = "Wszyscy kupujący",
  clearMeta = "Wyczyść filtr kupującego",
  isOpen,
  onClose,
  onSelectBuyer,
  selectedBuyerId,
}: EnrollmentBuyerFilterModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [buyers, setBuyers] = useState<BuyerPickerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void buyerApi
      .getBuyerPickerItems({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setBuyers(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading buyer picker items:", error);
        if (!cancelled) {
          setBuyers(emptyPagedResult<BuyerPickerItem>().items);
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

  const handleSelect = (buyer: BuyerPickerItem | null) => {
    onSelectBuyer(buyer);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz kupującego">
      <div className="subject-filter-modal">
        <Input
          id="enrollmentBuyerModalSearch"
          label="Szukaj kupującego"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: imię, nazwisko albo e-mail"
          value={searchText}
        />

        <div className="subject-filter-modal-list">
          {allowClear ? (
            <button
              className={`subject-filter-option${selectedBuyerId === "" ? " is-selected" : ""}`}
              onClick={() => handleSelect(null)}
              type="button"
            >
              <span className="subject-filter-option-title">{clearLabel}</span>
              <span className="subject-filter-option-meta">{clearMeta}</span>
            </button>
          ) : null}

          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? buyers.map((buyer) => (
                <button
                  key={buyer.id}
                  className={`subject-filter-option${
                    selectedBuyerId === String(buyer.id) ? " is-selected" : ""
                  }`}
                  onClick={() => handleSelect(buyer)}
                  type="button"
                >
                  <span className="subject-filter-option-title">{buyer.fullName}</span>
                  <span className="subject-filter-option-meta">
                    {buyer.email || buyer.contactEmail} | Zamówienia: {buyer.orderCount}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && buyers.length === 0 ? (
            <div className="empty-box">Brak kupujących pasujących do wyszukiwania.</div>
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
