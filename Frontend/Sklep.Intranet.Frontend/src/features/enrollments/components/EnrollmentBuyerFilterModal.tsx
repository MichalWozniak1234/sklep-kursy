import { useEffect, useState } from "react";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import type { Buyer } from "@/features/buyers/types/buyer";

interface EnrollmentBuyerFilterModalProps {
  buyers: Buyer[];
  isOpen: boolean;
  onClose: () => void;
  onSelectBuyerId: (value: string) => void;
  selectedBuyerId: string;
}

export default function EnrollmentBuyerFilterModal({
  buyers,
  isOpen,
  onClose,
  onSelectBuyerId,
  selectedBuyerId,
}: EnrollmentBuyerFilterModalProps) {
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSearchText("");
    }
  }, [isOpen]);

  const normalizedSearch = searchText.trim().toLowerCase();
  const filteredBuyers = buyers.filter((buyer) =>
    `${buyer.fullName} ${buyer.email} ${buyer.contactEmail}`.toLowerCase().includes(normalizedSearch)
  );

  const handleSelect = (value: string) => {
    onSelectBuyerId(value);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz kupującego">
      <div className="subject-filter-modal">
        <Input
          id="enrollmentBuyerModalSearch"
          label="Szukaj kupującego"
          onValueChange={setSearchText}
          placeholder="Imię, nazwisko lub email"
          value={searchText}
        />

        <div className="subject-filter-modal-list">
          <button
            className={`subject-filter-option${
              selectedBuyerId === "" ? " is-selected" : ""
            }`}
            onClick={() => handleSelect("")}
            type="button"
          >
            <span className="subject-filter-option-title">Wszyscy kupujący</span>
            <span className="subject-filter-option-meta">Wyczyść filtr kupującego</span>
          </button>

          {filteredBuyers.map((buyer) => (
            <button
              key={buyer.id}
              className={`subject-filter-option${
                selectedBuyerId === String(buyer.id) ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(String(buyer.id))}
              type="button"
            >
              <span className="subject-filter-option-title">{buyer.fullName}</span>
              <span className="subject-filter-option-meta">
                {buyer.email || buyer.contactEmail} | Zamówienia: {buyer.orderCount}
              </span>
            </button>
          ))}

          {filteredBuyers.length === 0 ? (
            <div className="empty-box">Brak kupujących pasujących do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}

