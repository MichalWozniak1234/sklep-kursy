import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { lecturerApi } from "@/features/lecturers/api/lecturerApi";
import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface CourseLecturerPickerModalProps {
  allowClear?: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSelectLecturer: (lecturer: LecturerPickerItem | null) => void;
  selectedLecturerId: string;
}

export default function CourseLecturerPickerModal({
  allowClear = true,
  isOpen,
  onClose,
  onSelectLecturer,
  selectedLecturerId,
}: CourseLecturerPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [lecturers, setLecturers] = useState<LecturerPickerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void lecturerApi
      .getLecturerPickerList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setLecturers(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading lecturer picker items:", error);
        if (!cancelled) {
          setLecturers(emptyPagedResult<LecturerPickerItem>().items);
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
  }, [debouncedSearch, isOpen, page]);

  const handleSelect = (lecturer: LecturerPickerItem | null) => {
    onSelectLecturer(lecturer);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz prowadzącego">
      <div className="course-filter-modal">
        <Input
          id="courseLecturerModalSearch"
          label="Szukaj prowadzącego"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: imię, nazwisko albo tytuł"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {allowClear ? (
            <button
              className={`course-filter-option${selectedLecturerId === "" ? " is-selected" : ""}`}
              onClick={() => handleSelect(null)}
              type="button"
            >
              <span className="course-filter-option-title">Bez przypisania</span>
              <span className="course-filter-option-meta">Wyczyść prowadzącego dla tej pozycji</span>
            </button>
          ) : null}

          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? lecturers.map((lecturer) => (
                <button
                  key={lecturer.id}
                  className={`course-filter-option${
                    selectedLecturerId === String(lecturer.id) ? " is-selected" : ""
                  }`}
                  onClick={() => handleSelect(lecturer)}
                  type="button"
                >
                  <span className="course-filter-option-title">{lecturer.fullName}</span>
                  <span className="course-filter-option-meta">
                    {lecturer.lecturerTitleName || `Id: ${lecturer.id}`}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && lecturers.length === 0 ? (
            <div className="empty-box">Brak prowadzących pasujących do wyszukiwania.</div>
          ) : null}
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
