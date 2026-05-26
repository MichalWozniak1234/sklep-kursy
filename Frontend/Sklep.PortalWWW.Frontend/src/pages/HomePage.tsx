import { useEffect } from "react";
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
  const { courses, isLoading, error } = useCoursesPage(
    activeCategoryKey,
    searchValue,
    categoryKeyToId
  );

  const title = searchValue.trim()
    ? `Wyniki wyszukiwania: „${searchValue}"`
    : (categoryLabels[activeCategoryKey] ?? "Wszystkie kursy");

  const countLabel = courses.length === 1 ? "1 kurs" : `${courses.length} kursów`;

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
          <p className="home-section-subtitle">
            {isLoading ? "Ładowanie kursów..." : countLabel}
          </p>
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
          <CourseGrid courses={courses} onAddToCart={onAddToCart} />
        )}
      </div>
    </div>
  );
}
