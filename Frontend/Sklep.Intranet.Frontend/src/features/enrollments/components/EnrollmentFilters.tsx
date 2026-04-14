import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Buyer } from "@/features/buyers/types/buyer";
import type { Course } from "@/features/courses/types/course";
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
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <Input
          containerClassName="field-wide"
          id="enrollmentSearchText"
          label="Wyszukiwanie"
          onValueChange={onSearchTextChange}
          placeholder="Kupujacy, email, kurs, numer zamowienia..."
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

        <Select
          id="enrollmentBuyerId"
          label="Kupujacy"
          onValueChange={onBuyerIdChange}
          value={buyerId}
        >
          <option value="">Wszyscy</option>
          {buyers.map((buyer) => (
            <option key={buyer.id} value={buyer.id}>
              {buyer.fullName}
            </option>
          ))}
        </Select>

        <Select
          id="enrollmentCourseId"
          label="Kurs"
          onValueChange={onCourseIdChange}
          value={courseId}
        >
          <option value="">Wszystkie</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.code} - {course.title}
            </option>
          ))}
        </Select>
      </div>

      <div className="actions-row actions-row-end">
        <Button onClick={onRefresh}>Odswiez</Button>
      </div>
    </div>
  );
}
