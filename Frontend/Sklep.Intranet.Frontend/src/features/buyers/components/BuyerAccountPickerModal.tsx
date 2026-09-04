import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { buyerApi, type BuyerAccountPickerItem } from "@/features/buyers/api/buyerApi";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface BuyerAccountPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (account: BuyerAccountPickerItem) => void;
  selectedUserId: string;
}

export default function BuyerAccountPickerModal({
  isOpen,
  onClose,
  onSelectAccount,
  selectedUserId,
}: BuyerAccountPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [accounts, setAccounts] = useState<BuyerAccountPickerItem[]>([]);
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
      .getAvailableAccounts({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setAccounts(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading available buyer accounts:", error);
        if (!cancelled) {
          setAccounts(emptyPagedResult<BuyerAccountPickerItem>().items);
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

  const handleSelect = (account: BuyerAccountPickerItem) => {
    onSelectAccount(account);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz konto użytkownika">
      <div className="subject-filter-modal">
        <Input
          id="buyerAccountModalSearch"
          label="Szukaj konta"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: login albo e-mail"
          value={searchText}
        />

        <div className="subject-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? accounts.map((account) => (
                <button
                  key={account.id}
                  className={`subject-filter-option${
                    selectedUserId === account.id ? " is-selected" : ""
                  }`}
                  onClick={() => handleSelect(account)}
                  type="button"
                >
                  <span className="subject-filter-option-title">
                    {account.userName || "(brak loginu)"}
                  </span>
                  <span className="subject-filter-option-meta">
                    {account.email || "(brak e-maila)"}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && accounts.length === 0 ? (
            <div className="empty-box">Brak kont pasujących do wyszukiwania.</div>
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
