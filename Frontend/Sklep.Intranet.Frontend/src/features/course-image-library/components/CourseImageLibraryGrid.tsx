import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseImageLibraryGridProps {
  images: CourseImageLibraryItem[];
  isLoading: boolean;
  onSelectImage: (image: CourseImageLibraryItem) => void;
  selectedImageId: number | null;
}

export default function CourseImageLibraryGrid({
  images,
  isLoading,
  onSelectImage,
  selectedImageId,
}: CourseImageLibraryGridProps) {
  if (isLoading) {
    return <div className="empty-box">Ladowanie galerii zdjec...</div>;
  }

  if (images.length === 0) {
    return <div className="empty-box">Brak zdjec w galerii.</div>;
  }

  return (
    <div className="course-image-admin-grid">
      {images.map((image) => {
        const imageUrl = resolveMediaUrl(image.imageUrl);
        const isSelected = image.id === selectedImageId;

        return (
          <button
            className={`course-image-admin-card${isSelected ? " is-selected" : ""}`}
            key={image.id}
            onClick={() => onSelectImage(image)}
            type="button"
          >
            {imageUrl ? (
              <img alt={image.fileName} src={imageUrl} />
            ) : (
              <span className="course-image-admin-card__empty">Brak podgladu</span>
            )}
            <span className="course-image-admin-card__title">{image.fileName}</span>
            <span className="course-image-admin-card__meta">{image.categoryName}</span>
          </button>
        );
      })}
    </div>
  );
}
