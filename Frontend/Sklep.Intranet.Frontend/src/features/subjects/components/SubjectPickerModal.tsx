import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { subjectApi } from "@/features/subjects/api/subjectApi";
import type { SubjectListItem } from "@/features/subjects/types/subject";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface SubjectPickerModalProps {
  allowClear?: boolean;
  clearLabel?: string;
  clearMeta?: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectSubject: (subject: SubjectListItem | null) => void;
  selectedSubjectId: string;
}

export default function SubjectPickerModal({
  allowClear = false,
  clearLabel = "Wszystkie przedmioty",
  clearMeta = "Wyczysc filtr przedmiotu",
  isOpen,
  onClose,
  onSelectSubject,
  selectedSubjectId,
}: SubjectPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [subjects, setSubjects] = useState<SubjectListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void subjectApi
      .getSubjectList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
        sortKey: "code",
        sortDirection: "asc",
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setSubjects(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading subject picker items:", error);
        if (!cancelled) {
          setSubjects(emptyPagedResult<SubjectListItem>().items);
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

  const handleSelect = (subject: SubjectListItem | null) => {
    onSelectSubject(subject);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz przedmiot">
      <div className="course-filter-modal">
        <Input
          id="subjectPickerModalSearch"
          label="Szukaj przedmiotu"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: kod, nazwa albo kategoria"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {allowClear ? (
            <button
              className={`course-filter-option${selectedSubjectId === "" ? " is-selected" : ""}`}
              onClick={() => handleSelect(null)}
              type="button"
            >
              <span className="course-filter-option-title">{clearLabel}</span>
              <span className="course-filter-option-meta">{clearMeta}</span>
            </button>
          ) : null}

          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? subjects.map((subject) => (
                <button
                  key={subject.id}
                  className={`course-filter-option${
                    selectedSubjectId === String(subject.id) ? " is-selected" : ""
                  }`}
                  onClick={() => handleSelect(subject)}
                  type="button"
                >
                  <span className="course-filter-option-title">
                    {subject.code} - {subject.title}
                  </span>
                  <span className="course-filter-option-meta">
                    Aktywne kursy: {subject.activeCourseCount} / Wszystkie: {subject.courseCount}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && subjects.length === 0 ? (
            <div className="empty-box">Brak przedmiotów pasujących do wyszukiwania.</div>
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
