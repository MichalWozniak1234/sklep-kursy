import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Buyer } from "@/features/buyers/types/buyer";
import type { Course } from "@/features/courses/types/course";
import EnrollmentBuyerFilterModal from "@/features/enrollments/components/EnrollmentBuyerFilterModal";
import EnrollmentCourseFilterModal from "@/features/enrollments/components/EnrollmentCourseFilterModal";
import { enrollmentStatusOptions } from "@/features/enrollments/types/enrollmentForm";

interface EnrollmentFiltersProps {
  buyerId: string;
  buyers: Buyer[];
  courseId: string;
  courses: Course[];
  onBuyerIdChange: (value: string) => void;
  onCourseIdChange: (value: string) => void;
  onRefresh: () => void;
  onSearchTextChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  searchText: string;
  status: string;
}

export default function EnrollmentFilters({
  buyerId,
  buyers,
  courseId,
  courses,
  onBuyerIdChange,
  onCourseIdChange,
  onRefresh,
  onSearchTextChange,
  onStatusChange,
  searchText,
  status,
}: EnrollmentFiltersProps) {
  const [isBuyerModalOpen, setIsBuyerModalOpen] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const selectedBuyer = buyers.find((buyer) => String(buyer.id) === buyerId) ?? null;
  const selectedCourse = courses.find((course) => String(course.id) === courseId) ?? null;

  return (
    <>
      <div className="filters-stack">
        <div className="filters-grid filters-grid-courses">
          <Input
            containerClassName="field-wide"
            id="enrollmentSearchText"
            label="Wyszukiwanie"
            onValueChange={onSearchTextChange}
            placeholder="Kupujący, email, kurs, numer zamówienia..."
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
            <label htmlFor="enrollmentBuyerIdTrigger">Kupujący</label>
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
            <label htmlFor="enrollmentCourseIdTrigger">Kurs</label>
            <button
              className="field-trigger-button"
              id="enrollmentCourseIdTrigger"
              onClick={() => setIsCourseModalOpen(true)}
              type="button"
            >
              {selectedCourse
                ? `${selectedCourse.code} - ${selectedCourse.title}`
                : "Wszystkie"}
            </button>
          </div>
        </div>

        <div className="actions-row actions-row-end">
          <Button onClick={onRefresh}>Odśwież</Button>
        </div>
      </div>

      <EnrollmentBuyerFilterModal
        buyers={buyers}
        isOpen={isBuyerModalOpen}
        onClose={() => setIsBuyerModalOpen(false)}
        onSelectBuyerId={onBuyerIdChange}
        selectedBuyerId={buyerId}
      />

      <EnrollmentCourseFilterModal
        courses={courses}
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        onSelectCourseId={onCourseIdChange}
        selectedCourseId={courseId}
      />
    </>
  );
}
