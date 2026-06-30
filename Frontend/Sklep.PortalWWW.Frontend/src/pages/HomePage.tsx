import { useEffect } from "react";
import Pagination from "@/components/common/Pagination";
import CourseGrid from "@/features/courses/components/CourseGrid";
import { useCoursesPage } from "@/features/courses/hooks/useCoursesPage";
import type { CourseListItem } from "@/features/courses/types/course";

interface HomePageProps {
  activeCategoryKey: string;
  searchValue: string;
  categoryKeyToId: Record<string, number>;
  categoryLabels: Record<string, string>;
  onAddToCart: (course: CourseListItem) => void;
  onCoursesCountChange?: (count: number) => void;
}

export default function HomePage({
  activeCategoryKey,
  searchValue,
  categoryKeyToId,
  categoryLabels,
  onAddToCart,
  onCoursesCountChange,
}: HomePageProps) {
  const {
    courses,
    paginatedCourses,
    currentPage,
    pageSize,
    totalPages,
    setCurrentPage,
    isLoading,
    error,
  } = useCoursesPage(activeCategoryKey, searchValue, categoryKeyToId);

  const title = searchValue.trim()
    ? `Wyniki wyszukiwania: „${searchValue}"`
    : (categoryLabels[activeCategoryKey] ?? "Wszystkie kursy");

  const countLabel = (() => {
    if (isLoading) {
      return "Ładowanie kursów...";
    }

    if (courses.length === 0) {
      return "Brak kursów";
    }

    if (courses.length <= pageSize) {
      return courses.length === 1 ? "1 kurs" : `${courses.length} kursów`;
    }

    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, courses.length);
    const totalLabel = courses.length === 1 ? "1 kurs" : `${courses.length} kursów`;
    return `Wyświetlane ${startItem}-${endItem} z ${totalLabel}`;
  })();

  useEffect(() => {
    if (
      onCoursesCountChange &&
      activeCategoryKey === "wszystkie" &&
      !searchValue.trim() &&
      !isLoading
    ) {
      onCoursesCountChange(courses.length);
    }
  }, [
    activeCategoryKey,
    courses.length,
    isLoading,
    onCoursesCountChange,
    searchValue,
  ]);

  return (
    <div className="page-layout">
      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">{title}</h1>
          <p className="home-section-subtitle">{countLabel}</p>
        </div>
      </div>
      <div className="page-layout-body">
        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie kursów...</p>
          </div>
        ) : (
          <>
            <CourseGrid courses={paginatedCourses} onAddToCart={onAddToCart} />
            <Pagination
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              pageSize={pageSize}
              totalItems={courses.length}
              totalPages={totalPages}
            />
          </>
        )}
      </div>
    </div>
  );
}
