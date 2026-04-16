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
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz kupujacego">
      <div className="course-filter-modal">
        <Input
          id="enrollmentBuyerModalSearch"
          label="Szukaj kupujacego"
          onValueChange={setSearchText}
          placeholder="Imie, nazwisko lub email"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          <button
            className={`course-filter-option${
              selectedBuyerId === "" ? " is-selected" : ""
            }`}
            onClick={() => handleSelect("")}
            type="button"
          >
            <span className="course-filter-option-title">Wszyscy kupujacy</span>
            <span className="course-filter-option-meta">Wyczysc filtr kupujacego</span>
          </button>

          {filteredBuyers.map((buyer) => (
            <button
              key={buyer.id}
              className={`course-filter-option${
                selectedBuyerId === String(buyer.id) ? " is-selected" : ""
              }`}
              onClick={() => handleSelect(String(buyer.id))}
              type="button"
            >
              <span className="course-filter-option-title">{buyer.fullName}</span>
              <span className="course-filter-option-meta">
                {buyer.email || buyer.contactEmail} | Zamowienia: {buyer.orderCount}
              </span>
            </button>
          ))}

          {filteredBuyers.length === 0 ? (
            <div className="empty-box">Brak kupujacych pasujacych do wyszukiwania.</div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
