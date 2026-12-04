import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { studentGroupApi } from "@/features/student-groups/api/studentGroupApi";
import type { StudentGroupListItem } from "@/features/student-groups/types/studentGroup";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface StudyPlanStudentGroupLinkModalProps {
  excludeStudyPlanId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectGroupId: (groupId: number) => void;
  selectedGroupId: number | null;
}

export default function StudyPlanStudentGroupLinkModal({
  excludeStudyPlanId,
  isOpen,
  onClose,
  onSelectGroupId,
  selectedGroupId,
}: StudyPlanStudentGroupLinkModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [groups, setGroups] = useState<StudentGroupListItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [excludeStudyPlanId, setPage]);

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
        excludeStudyPlanId: excludeStudyPlanId ?? undefined,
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
  }, [debouncedSearch, excludeStudyPlanId, isOpen, page]);

  const handleSelect = (groupId: number) => {
    onSelectGroupId(groupId);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Powiąż grupę studencką">
      <div className="course-filter-modal">
        <Input
          id="studyPlanGroupLinkModalSearch"
          label="Szukaj grupy"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: kod albo nazwa grupy"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? groups.map((group) => (
                <button
                  className={`course-filter-option${selectedGroupId === group.id ? " is-selected" : ""}`}
                  key={group.id}
                  onClick={() => handleSelect(group.id)}
                  type="button"
                >
                  <span className="course-filter-option-title">
                    {group.code} — {group.name}
                  </span>
                  <span className="course-filter-option-meta">
                    {group.studyPlanName ? `Plan: ${group.studyPlanName}` : "Bez przypisanego planu"}
                  </span>
                </button>
              ))
            : null}

          {!isLoading && groups.length === 0 ? (
            <div className="empty-box">Brak grup pasujących do wyszukiwania.</div>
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
