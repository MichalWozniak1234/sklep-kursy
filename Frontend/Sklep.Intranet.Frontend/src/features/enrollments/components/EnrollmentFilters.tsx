import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import EnrollmentBuyerFilterModal from "@/features/enrollments/components/EnrollmentBuyerFilterModal";
import { enrollmentStatusOptions } from "@/features/enrollments/types/enrollmentForm";
import SubjectPickerModal from "@/features/subjects/components/SubjectPickerModal";
import type { SubjectListItem } from "@/features/subjects/types/subject";

interface EnrollmentFiltersProps {
  buyerId: string;
  semester: string;
  semesters: string[];
  subjectId: string;
  onBuyerIdChange: (value: string) => void;
  onSemesterChange: (value: string) => void;
  onSubjectIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  searchText: string;
  status: string;
}

export default function EnrollmentFilters({
  buyerId,
  semester,
  semesters,
  subjectId,
  onBuyerIdChange,
  onSemesterChange,
  onSubjectIdChange,
  onRefresh,
  onSearchTextChange,
  onStatusChange,
  searchText,
  status,
}: EnrollmentFiltersProps) {
  const [isBuyerModalOpen, setIsBuyerModalOpen] = useState(false);
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState<BuyerPickerItem | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectListItem | null>(null);

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-subjects">
          <Input
            containerClassName="field-wide"
            id="enrollmentSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Od 3 znaków: nazwisko, album, e-mail, przedmiot, ORD-..."
            value={searchText}
          />

          <Select
            id="enrollmentStatus"
            label="Status"
            onValueChange={onStatusChange}
            value={status}
          >
            <option value="">Wszystkie</option>
            {enrollmentStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <div className="field">
            <label htmlFor="enrollmentBuyerIdTrigger">Kupujacy</label>
            <button
              className="field-trigger-button"
              id="enrollmentBuyerIdTrigger"
              onClick={() => setIsBuyerModalOpen(true)}
              type="button"
            >
              {selectedBuyer && String(selectedBuyer.id) === buyerId
                ? selectedBuyer.fullName
                : buyerId
                  ? "Wybrany kupujący"
                  : "Wszyscy"}
            </button>
          </div>

          <div className="field">
            <label htmlFor="enrollmentSubjectIdTrigger">Przedmiot</label>
            <button
              className="field-trigger-button"
              id="enrollmentSubjectIdTrigger"
              onClick={() => setIsSubjectModalOpen(true)}
              type="button"
            >
              {selectedSubject && String(selectedSubject.id) === subjectId
                ? `${selectedSubject.code} - ${selectedSubject.title}`
                : subjectId
                  ? "Wybrany przedmiot"
                  : "Wszystkie"}
            </button>
          </div>

          <Select
            id="enrollmentSemester"
            label="Semestr"
            onValueChange={onSemesterChange}
            value={semester}
          >
            <option value="">Wszystkie</option>
            {semesters.map((semesterName) => (
              <option key={semesterName} value={semesterName}>
                {semesterName}
              </option>
            ))}
          </Select>
        </div>

        <div className="actions-row actions-row-end">
          <Button onClick={onRefresh}>Odswiez</Button>
        </div>
      </div>

      <EnrollmentBuyerFilterModal
        allowClear
        isOpen={isBuyerModalOpen}
        onClose={() => setIsBuyerModalOpen(false)}
        onSelectBuyer={(buyer) => {
          setSelectedBuyer(buyer);
          onBuyerIdChange(buyer ? String(buyer.id) : "");
        }}
        selectedBuyerId={buyerId}
      />

      <SubjectPickerModal
        allowClear
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        onSelectSubject={(subject) => {
          setSelectedSubject(subject);
          onSubjectIdChange(subject ? String(subject.id) : "");
        }}
        selectedSubjectId={subjectId}
      />
    </>
  );
}
