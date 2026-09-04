import Pagination from "@/components/common/Pagination";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { DEFAULT_PAGE_SIZE } from "@/types/paging";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseImageLibraryGridProps {
  images: CourseImageLibraryItem[];
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onSelectImage: (image: CourseImageLibraryItem) => void;
  page: number;
  selectedImageId: number | null;
  totalCount: number;
}

export default function CourseImageLibraryGrid({
  images,
  isLoading,
  onPageChange,
  onSelectImage,
  page,
  selectedImageId,
  totalCount,
}: CourseImageLibraryGridProps) {
  if (isLoading) {
    return <div className="empty-box">Ladowanie galerii zdjec...</div>;
  }

  if (images.length === 0) {
    return <div className="empty-box">Brak zdjec w galerii.</div>;
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));

  return (
    <>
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
                <img alt={image.fileName} loading="lazy" src={imageUrl} />
              ) : (
                <span className="course-image-admin-card__empty">Brak podgladu</span>
              )}
              <span className="course-image-admin-card__title">{image.fileName}</span>
              <span className="course-image-admin-card__meta">{image.categoryName}</span>
            </button>
          );
        })}
      </div>
      <Pagination
        currentPage={page}
        onPageChange={onPageChange}
        pageSize={DEFAULT_PAGE_SIZE}
        totalItems={totalCount}
        totalPages={totalPages}
      />
    </>
  );
}
