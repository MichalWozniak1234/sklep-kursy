import type { CourseListItem } from "../types/course";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseCardProps {
  course: CourseListItem;
  onAddToCart: (course: CourseListItem) => void;
}

function formatPrice(price: number): string {
  if (price === 0) return "Bezpłatny";
  return new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(price);
}

function formatDuration(minutes: number | null): string | null {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} godz`;
  return `${h} godz ${m} min`;
}

export default function CourseCard({ course, onAddToCart }: CourseCardProps) {
  const duration = formatDuration(course.durationMinutes);
  const isFree = course.price === 0;
  const imageUrl = resolveMediaUrl(course.imageUrl);
  const courseHref = `#courses/${course.id}`;

  const navigateToCourse = () => {
    window.location.hash = courseHref;
  };

  return (
    <article
      className="course-card"
      role="link"
      tabIndex={0}
      onClick={navigateToCourse}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigateToCourse();
        }
      }}
      aria-label={`Zobacz szczegóły kursu: ${course.title}`}
    >
      <div className="course-card-image-wrapper">
        {imageUrl ? (
          <img
            className="course-card-image"
            src={imageUrl}
            alt={course.title}
            loading="lazy"
          />
        ) : (
          <div
            className="course-card-image"
            style={{ background: "var(--color-background)", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <i className="bi bi-book" style={{ fontSize: 40, color: "var(--color-text-muted)" }} />
          </div>
        )}
      </div>

      <div className="course-card-body">
        <span className="course-card-category">{course.categoryName}</span>
        <h3 className="course-card-title">{course.title}</h3>
        {duration && (
          <div className="course-card-meta">
            <i className="bi bi-clock" />
            {duration}
          </div>
        )}
      </div>

      <div className="course-card-footer">
        {isFree ? (
          <span className="course-card-price-free">{formatPrice(course.price)}</span>
        ) : (
          <span className="course-card-price">{formatPrice(course.price)}</span>
        )}
        <button
          type="button"
          className="course-card-add-btn"
          onClick={(event) => {
            event.stopPropagation();
            onAddToCart(course);
          }}
          onKeyDown={(event) => event.stopPropagation()}
          aria-label={`Dodaj do koszyka: ${course.title}`}
        >
          <i className="bi bi-cart-plus" aria-hidden="true" />
          Do koszyka
        </button>
      </div>
    </article>
  );
}
