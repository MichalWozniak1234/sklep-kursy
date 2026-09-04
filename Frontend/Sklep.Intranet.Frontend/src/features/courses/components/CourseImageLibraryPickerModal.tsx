import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { courseImageLibraryApi } from "@/features/course-image-library/api/courseImageLibraryApi";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseImageLibraryPickerModalProps {
  categoryId: number | null;
  categoryName: string;
  isOpen: boolean;
  isSelecting: boolean;
  onClose: () => void;
  onSelectImage: (imageId: number) => void;
  selectedImageUrl: string;
}

export default function CourseImageLibraryPickerModal({
  categoryId,
  categoryName,
  isOpen,
  isSelecting,
  onClose,
  onSelectImage,
  selectedImageUrl,
}: CourseImageLibraryPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [images, setImages] = useState<CourseImageLibraryItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [categoryId, setPage]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (!categoryId) {
      setImages([]);
      setTotalCount(0);
      setTotalPages(0);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void courseImageLibraryApi
      .getList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
        categoryId,
        isActive: true,
        sortKey: "id",
        sortDirection: "desc",
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setImages(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading course image library picker:", error);
        if (!cancelled) {
          setImages(emptyPagedResult<CourseImageLibraryItem>().items);
          setTotalCount(0);
          setTotalPages(0);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId, debouncedSearch, isOpen, page]);

  return (
    <Modal
      dialogClassName="modal-dialog--wide"
      isOpen={isOpen}
      onClose={onClose}
      title="Wybierz zdjecie kursu"
    >
      <div className="course-image-library-modal">
        <div className="course-image-library-modal__summary">
          <span>Kategoria</span>
          <strong>{categoryName || "Brak wybranej kategorii"}</strong>
        </div>

        <Input
          id="courseImageLibraryPickerSearch"
          label="Szukaj zdjecia"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: nazwa pliku"
          value={searchText}
        />

        {isLoading ? <div className="empty-box">Ladowanie zdjec...</div> : null}

        {!isLoading && images.length === 0 ? (
          <div className="empty-box">Brak aktywnych zdjec w kategorii tego przedmiotu.</div>
        ) : null}

        {!isLoading && images.length > 0 ? (
          <div className="course-image-library-grid">
            {images.map((image) => {
              const imageUrl = resolveMediaUrl(image.imageUrl);
              const isSelected = image.imageUrl === selectedImageUrl;

              return (
                <button
                  className={`course-image-library-card${isSelected ? " is-selected" : ""}`}
                  disabled={isSelecting}
                  key={image.id}
                  onClick={() => onSelectImage(image.id)}
                  type="button"
                >
                  {imageUrl ? (
                    <img alt={image.fileName} loading="lazy" src={imageUrl} />
                  ) : (
                    <span>Brak podgladu</span>
                  )}
                  <span>{image.fileName}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        <PickerPagination
          currentPage={page}
          onPageChange={setPage}
          totalCount={totalCount}
          totalPages={totalPages}
        />

        <div className="editor-footer-actions">
          <Button disabled={isSelecting} onClick={onClose} type="button" variant="secondary">
            Zamknij
          </Button>
        </div>
      </div>
    </Modal>
  );
}
