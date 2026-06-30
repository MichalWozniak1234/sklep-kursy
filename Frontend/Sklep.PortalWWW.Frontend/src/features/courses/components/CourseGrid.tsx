import type { CourseListItem } from "../types/course";
import CourseCard from "./CourseCard";

interface CourseGridProps {
  courses: CourseListItem[];
  onAddToCart: (course: CourseListItem) => void;
}

export default function CourseGrid({ courses, onAddToCart }: CourseGridProps) {
  if (courses.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-card">
          <img
            className="empty-state-illustration"
            src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14/assets/svg/1f50d.svg"
            alt=""
            aria-hidden="true"
          />
          <p className="empty-state-title">Niestety nie udało nam się znaleźć takiego kursu</p>
        </div>
      </div>
    );
  }

  return (
    <div className="course-grid">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
}
