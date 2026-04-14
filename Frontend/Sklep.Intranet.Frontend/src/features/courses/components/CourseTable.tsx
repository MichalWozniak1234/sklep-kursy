import type {
  CourseSortDirection,
  CourseSortKey,
} from "@/features/courses/types/courseForm";
import type { Course } from "@/features/courses/types/course";

interface CourseTableProps {
  courses: Course[];
  isLoading: boolean;
  onSelectCourse: (course: Course) => void;
  onSortChange: (sortKey: CourseSortKey) => void;
  selectedCourseId: number | null;
  sortDirection: CourseSortDirection;
  sortKey: CourseSortKey;
}

const tableColumns: { key: CourseSortKey; label: string }[] = [
  { key: "id", label: "Id" },
  { key: "code", label: "Kod" },
  { key: "title", label: "Nazwa" },
  { key: "price", label: "Cena" },
  { key: "categoryName", label: "Kategoria" },
  { key: "lecturerFullName", label: "Prowadzacy" },
];

export default function CourseTable({
  courses,
  isLoading,
  onSelectCourse,
  onSortChange,
  selectedCourseId,
  sortDirection,
  sortKey,
}: CourseTableProps) {
  if (isLoading) {
    return <div className="empty-box">Ladowanie...</div>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          {tableColumns.map((column) => (
            <th key={column.key}>
              <button className="sort-button" onClick={() => onSortChange(column.key)}>
                {column.label}
                {sortKey === column.key
                  ? ` ${sortDirection === "asc" ? "^" : "v"}`
                  : ""}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {courses.map((course) => (
          <tr
            key={course.id}
            className={selectedCourseId === course.id ? "selected-row" : ""}
            onClick={() => onSelectCourse(course)}
          >
            <td>{course.id}</td>
            <td>{course.code}</td>
            <td>{course.title}</td>
            <td>{course.price.toFixed(2)} zl</td>
            <td>{course.categoryName || "-"}</td>
            <td>{course.lecturerFullName || "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
