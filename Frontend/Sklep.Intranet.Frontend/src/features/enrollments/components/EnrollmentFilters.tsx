import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { BuyerPickerItem } from "@/features/buyers/types/buyer";
import type { SubjectListItem } from "@/features/subjects/types/subject";
import EnrollmentBuyerFilterModal from "@/features/enrollments/components/EnrollmentBuyerFilterModal";
import EnrollmentSubjectFilterModal from "@/features/enrollments/components/EnrollmentSubjectFilterModal";
import { enrollmentStatusOptions } from "@/features/enrollments/types/enrollmentForm";

interface EnrollmentFiltersProps {
  buyerId: string;
  buyers: BuyerPickerItem[];
  semester: string;
  semesters: string[];
  subjectId: string;
  subjects: SubjectListItem[];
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
  buyers,
  semester,
  semesters,
  subjectId,
  subjects,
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
  const selectedBuyer = buyers.find((buyer) => String(buyer.id) === buyerId) ?? null;
  const selectedSubject = subjects.find((subject) => String(subject.id) === subjectId) ?? null;

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-subjects">
          <Input
            containerClassName="field-wide"
            id="enrollmentSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Kupujacy, email, przedmiot, numer zamowienia..."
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
              {selectedBuyer ? selectedBuyer.fullName : "Wszyscy"}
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
              {selectedSubject ? `${selectedSubject.code} - ${selectedSubject.title}` : "Wszystkie"}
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
        buyers={buyers}
        isOpen={isBuyerModalOpen}
        onClose={() => setIsBuyerModalOpen(false)}
        onSelectBuyerId={onBuyerIdChange}
        selectedBuyerId={buyerId}
      />

      <EnrollmentSubjectFilterModal
        subjects={subjects}
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        onSelectSubjectId={onSubjectIdChange}
        selectedSubjectId={subjectId}
      />
    </>
  );
}
