import { useEffect, useMemo, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface CourseStudentGroupPickerModalProps {
  isOpen: boolean;
  onApply: (studentGroups: StudentGroupListItem[]) => void;
  onClose: () => void;
  selectedStudentGroups: StudentGroupListItem[];
}

export default function CourseStudentGroupPickerModal({
  isOpen,
  onApply,
  onClose,
  selectedStudentGroups,
}: CourseStudentGroupPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [groups, setGroups] = useState<StudentGroupListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [draftSelected, setDraftSelected] = useState<StudentGroupListItem[]>(selectedStudentGroups);

  useEffect(() => {
    if (isOpen) {
      setDraftSelected(selectedStudentGroups);
    }
  }, [isOpen, selectedStudentGroups]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void studentGroupApi
      .getStudentGroupList({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
        isActive: true,
        sortKey: "code",
        sortDirection: "asc",
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setGroups(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading student group picker items:", error);
        if (!cancelled) {
          setGroups(emptyPagedResult<StudentGroupListItem>().items);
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

  const selectedSet = useMemo(() => new Set(draftSelected.map((group) => group.id)), [draftSelected]);

  const visibleGroups = useMemo(() => {
    const selected = draftSelected.filter((group) => selectedSet.has(group.id));
    const matches = groups.filter((group) => !selectedSet.has(group.id));
    return [...selected, ...matches];
  }, [draftSelected, groups, selectedSet]);

  const toggleStudentGroup = (group: StudentGroupListItem) => {
    setDraftSelected((current) =>
      current.some((item) => item.id === group.id)
        ? current.filter((item) => item.id !== group.id)
        : [...current, group]
    );
  };

  const handleSelectVisible = () => {
    setDraftSelected((current) => {
      const byId = new Map(current.map((group) => [group.id, group]));
      for (const group of groups) {
        byId.set(group.id, group);
      }
      return Array.from(byId.values());
    });
  };

  const handleApply = () => {
    onApply(draftSelected);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz grupy studentow">
      <div className="course-filter-modal">
        <Input
          id="courseStudentGroupModalSearch"
          label="Szukaj grupy"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: kod albo nazwa grupy"
          value={searchText}
        />

        <div className="actions-row">
          <Button
            disabled={groups.length === 0}
            onClick={handleSelectVisible}
            type="button"
            variant="secondary"
          >
            Zaznacz widoczne
          </Button>
          <Button
            disabled={draftSelected.length === 0}
            onClick={() => setDraftSelected([])}
            type="button"
            variant="secondary"
          >
            Wyczysc
          </Button>
        </div>

        <div className="course-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? visibleGroups.map((group) => {
                const isSelected = selectedSet.has(group.id);

                return (
                  <button
                    key={group.id}
                    className={`course-filter-option${isSelected ? " is-selected" : ""}`}
                    onClick={() => toggleStudentGroup(group)}
                    type="button"
                  >
                    <span className="course-filter-option-title">{group.code}</span>
                    <span className="course-filter-option-meta">{group.name}</span>
                  </button>
                );
              })
            : null}

          {!isLoading && visibleGroups.length === 0 ? (
            <div className="empty-box">Brak grup studentow pasujących do wyszukiwania.</div>
          ) : null}
        </div>

        <PickerPagination
          currentPage={page}
          onPageChange={setPage}
          totalCount={totalCount}
          totalPages={totalPages}
        />

        <div className="actions-row">
          <Button variant="success" onClick={handleApply} type="button">
            Zastosuj wybor
          </Button>
          <Button variant="secondary" onClick={onClose} type="button">
            Anuluj
          </Button>
        </div>
      </div>
    </Modal>
  );
}
