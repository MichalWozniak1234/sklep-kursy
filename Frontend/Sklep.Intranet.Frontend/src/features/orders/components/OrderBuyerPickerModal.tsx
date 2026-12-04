import EnrollmentBuyerFilterModal from "@/features/enrollments/components/EnrollmentBuyerFilterModal";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";

interface OrderBuyerPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectBuyer: (buyer: BuyerPickerItem | null) => void;
  selectedBuyerId: string;
}

export default function OrderBuyerPickerModal({
  isOpen,
  onClose,
  onSelectBuyer,
  selectedBuyerId,
}: OrderBuyerPickerModalProps) {
  return (
    <EnrollmentBuyerFilterModal
      isOpen={isOpen}
      onClose={onClose}
      onSelectBuyer={onSelectBuyer}
      selectedBuyerId={selectedBuyerId}
    />
  );
}
