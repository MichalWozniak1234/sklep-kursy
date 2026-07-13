import Modal from "@/components/common/Modal";
import Button from "@/components/ui/Button";
import type { CourseImageLibraryItem } from "@/features/course-image-library/types/courseImageLibrary";
import { resolveMediaUrl } from "@/utils/mediaUrl";

interface CourseImageLibraryPickerModalProps {
  categoryName: string;
  images: CourseImageLibraryItem[];
  isLoading: boolean;
  isOpen: boolean;
  isSelecting: boolean;
  onClose: () => void;
  onSelectImage: (imageId: number) => void;
  selectedImageUrl: string;
}

export default function CourseImageLibraryPickerModal({
  categoryName,
  images,
  isLoading,
  isOpen,
  isSelecting,
  onClose,
  onSelectImage,
  selectedImageUrl,
}: CourseImageLibraryPickerModalProps) {
  const activeImages = images.filter((image) => image.isActive);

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

        {isLoading ? <div className="empty-box">Ladowanie zdjec...</div> : null}

        {!isLoading && activeImages.length === 0 ? (
          <div className="empty-box">Brak aktywnych zdjec w kategorii tego przedmiotu.</div>
        ) : null}

        {!isLoading && activeImages.length > 0 ? (
          <div className="course-image-library-grid">
            {activeImages.map((image) => {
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
                    <img alt={image.fileName} src={imageUrl} />
                  ) : (
                    <span>Brak podgladu</span>
                  )}
                  <span>{image.fileName}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="editor-footer-actions">
          <Button disabled={isSelecting} onClick={onClose} type="button" variant="secondary">
            Zamknij
          </Button>
        </div>
      </div>
    </Modal>
  );
}
