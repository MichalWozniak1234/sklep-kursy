import type { Buyer } from "../../types/buyer";
import type { Course } from "../../types/course";

interface EnrollmentFiltersProps {
  searchText: string;
  onSearchTextChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  buyerId: string;
  onBuyerIdChange: (value: string) => void;
  courseId: string;
  onCourseIdChange: (value: string) => void;
  buyers: Buyer[];
  courses: Course[];
  onRefresh: () => void;
}

const enrollmentStatusOptions = [
  { value: "0", label: "Aktywny" },
  { value: "1", label: "Ukonczony" },
  { value: "2", label: "Zablokowany" },
  { value: "3", label: "Wygasly" },
  { value: "4", label: "Anulowany" },
];

export default function EnrollmentFilters({
  searchText,
  onSearchTextChange,
  status,
  onStatusChange,
  buyerId,
  onBuyerIdChange,
  courseId,
  onCourseIdChange,
  buyers,
  courses,
  onRefresh,
}: EnrollmentFiltersProps) {
  return (
    <div className="filters-stack">
      <div className="filters-grid filters-grid-courses">
        <div className="field field-wide">
          <label htmlFor="enrollmentSearchText">Wyszukiwanie</label>
          <input
            id="enrollmentSearchText"
            value={searchText}
            onChange={(event) => onSearchTextChange(event.target.value)}
            placeholder="Kupujacy, email, kurs, numer zamowienia..."
          />
        </div>

        <div className="field">
          <label htmlFor="enrollmentStatus">Status</label>
          <select id="enrollmentStatus" value={status} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="">Wszystkie</option>
            {enrollmentStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="enrollmentBuyerId">Kupujacy</label>
          <select id="enrollmentBuyerId" value={buyerId} onChange={(event) => onBuyerIdChange(event.target.value)}>
            <option value="">Wszyscy</option>
            {buyers.map((buyer) => (
              <option key={buyer.id} value={buyer.id}>
                {buyer.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="enrollmentCourseId">Kurs</label>
          <select id="enrollmentCourseId" value={courseId} onChange={(event) => onCourseIdChange(event.target.value)}>
            <option value="">Wszystkie</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="actions-row actions-row-end">
        <button className="btn btn-primary" onClick={onRefresh}>
          Filtruj
        </button>
      </div>
    </div>
  );
}
