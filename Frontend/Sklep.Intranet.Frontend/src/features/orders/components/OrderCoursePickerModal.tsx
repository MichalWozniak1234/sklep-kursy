import { useEffect, useMemo, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import {
  formatCourseOptionLabel,
  isCourseAvailableForOrder,
  type CoursePickerItem,
} from "@/features/courses/types/course";
import { orderApi } from "@/features/orders/api/orderApi";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface OrderCoursePickerModalProps {
  blockedCourseIds: number[];
  buyerProfileId: number;
  excludedOrderId?: number;
  isOpen: boolean;
  onClose: () => void;
  onSelectCourse: (course: CoursePickerItem) => void;
  selectedCourseId: string;
}

export default function OrderCoursePickerModal({
  blockedCourseIds,
  buyerProfileId,
  excludedOrderId,
  isOpen,
  onClose,
  onSelectCourse,
  selectedCourseId,
}: OrderCoursePickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [courses, setCourses] = useState<CoursePickerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const excludedCourseIds = useMemo(
    () => Array.from(new Set(blockedCourseIds.filter((courseId) => courseId > 0))),
    [blockedCourseIds]
  );

  useEffect(() => {
    if (!isOpen || buyerProfileId <= 0) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void orderApi
      .getCoursePickerItemsForOrder(buyerProfileId, {
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
        excludedOrderId,
        excludedCourseIds,
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setCourses(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading order course picker items:", error);
        if (!cancelled) {
          setCourses(emptyPagedResult<CoursePickerItem>().items);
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
  }, [buyerProfileId, debouncedSearch, excludedCourseIds, excludedOrderId, isOpen, page]);

  const handleSelect = (course: CoursePickerItem) => {
    onSelectCourse(course);
    onClose();
  };

  const emptyMessage =
    buyerProfileId <= 0
      ? "Najpierw wybierz kupującego."
      : debouncedSearch.trim().length >= 3
        ? "Brak dostępnych kursów pasujących do wyszukiwania."
        : "Brak dostępnych kursów, które można dodać do zamówienia.";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz kurs">
      <div className="course-filter-modal">
        <Input
          id="orderCourseModalSearch"
          label="Szukaj kursu"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: kod, przedmiot, semestr..."
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? courses.map((course) => {
                const isSelected = selectedCourseId === String(course.id);
                const availabilityLabel =
                  course.availableSeats <= 0 ? "Brak miejsc" : `Wolne miejsca: ${course.availableSeats}`;
                const selectedLabel =
                  isSelected && !isCourseAvailableForOrder(course)
                    ? " | Obecnie wybrany kurs nie jest juz dostepny do nowych zapisow"
                    : "";

                return (
                  <button
                    key={course.id}
                    className={`course-filter-option${isSelected ? " is-selected" : ""}`}
                    onClick={() => handleSelect(course)}
                    type="button"
                  >
                    <span className="course-filter-option-title">{formatCourseOptionLabel(course)}</span>
                    <span className="course-filter-option-meta">
                      Status: {course.statusLabel} | {availabilityLabel}
                      {selectedLabel}
                    </span>
                  </button>
                );
              })
            : null}

          {!isLoading && courses.length === 0 ? <div className="empty-box">{emptyMessage}</div> : null}
        </div>

        <PickerPagination
          currentPage={page}
          onPageChange={setPage}
          totalCount={totalCount}
          totalPages={totalPages}
        />
      </div>
    </Modal>
  );
}
