import { useMemo, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { BuyerAccountPickerItem } from "@/features/buyers/api/buyerApi";

interface BuyerAccountPickerModalProps {
  accounts: BuyerAccountPickerItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (account: BuyerAccountPickerItem) => void;
  selectedUserId: string;
}

export default function BuyerAccountPickerModal({
  accounts,
  isOpen,
  onClose,
  onSelectAccount,
  selectedUserId,
}: BuyerAccountPickerModalProps) {
  const [searchText, setSearchText] = useState("");

  const filteredAccounts = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    if (!normalizedSearch) {
      return accounts;
    }

    return accounts.filter((account) =>
      `${account.userName} ${account.email}`.toLowerCase().includes(normalizedSearch)
    );
  }, [accounts, searchText]);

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
          placeholder="Login lub e-mail"
          value={searchText}
        />

        <div className="subject-filter-modal-list">
          {filteredAccounts.map((account) => (
            <button
              key={account.id}
              className={`subject-filter-option${
                selectedUserId === account.id ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(account)}
              type="button"
            >
              <span className="subject-filter-option-title">{account.userName || "(brak loginu)"}</span>
              <span className="subject-filter-option-meta">{account.email || "(brak e-maila)"}</span>
            </button>
          ))}

          {filteredAccounts.length === 0 ? (
            <div className="empty-box">Brak kont pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

