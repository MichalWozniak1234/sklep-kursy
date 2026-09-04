import { useEffect, useState } from "react";
import { PickerPagination } from "@/components/common/Pagination";
import Modal from "@/components/common/Modal";
import Input from "@/components/ui/Input";
import { courseGroupApi } from "@/features/course-groups/api/courseGroupApi";
import type { CourseGroupMemberPickerItem } from "@/features/course-groups/types/courseGroup";
import { usePickerPaging } from "@/hooks/usePickerPaging";
import { DEFAULT_PAGE_SIZE, emptyPagedResult, toServerSearch } from "@/types/paging";

interface CourseGroupMemberPickerModalProps {
  assignedMemberKeys: string[];
  courseGroupId: number;
  courseId: string;
  isOpen: boolean;
  onClose: () => void;
  onSelectMember: (member: CourseGroupMemberPickerItem) => void;
  selectedMemberKey: string;
}

function getMemberKey(member: CourseGroupMemberPickerItem) {
  return member.studentProfileId !== null ? `student:${member.studentProfileId}` : `user:${member.userId}`;
}

export default function CourseGroupMemberPickerModal({
  assignedMemberKeys,
  courseGroupId,
  courseId,
  isOpen,
  onClose,
  onSelectMember,
  selectedMemberKey,
}: CourseGroupMemberPickerModalProps) {
  const { debouncedSearch, page, searchText, setPage, setSearchText } = usePickerPaging(isOpen);
  const [members, setMembers] = useState<CourseGroupMemberPickerItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const assignedSet = new Set(assignedMemberKeys);

  useEffect(() => {
    if (!isOpen || !courseId) {
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    void courseGroupApi
      .getMemberPickerItems(courseGroupId, {
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: toServerSearch(debouncedSearch),
        courseId,
      })
      .then((data) => {
        if (cancelled) {
          return;
        }

        setMembers(data.items);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      })
      .catch((error) => {
        console.error("Error while loading course group member picker items:", error);
        if (!cancelled) {
          setMembers(emptyPagedResult<CourseGroupMemberPickerItem>().items);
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
  }, [courseGroupId, courseId, debouncedSearch, isOpen, page]);

  const visibleMembers = members.filter((member) => !assignedSet.has(getMemberKey(member)));

  const handleSelect = (member: CourseGroupMemberPickerItem) => {
    onSelectMember(member);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wybierz czlonka kursu">
      <div className="course-filter-modal">
        <Input
          id="courseGroupMemberModalSearch"
          label="Szukaj osoby"
          onValueChange={setSearchText}
          placeholder="Od 3 znaków: imię, nazwisko albo e-mail"
          value={searchText}
        />

        <div className="course-filter-modal-list">
          {isLoading ? <div className="empty-box">Ładowanie...</div> : null}

          {!isLoading
            ? visibleMembers.map((user) => {
                const memberKey = getMemberKey(user);

                return (
                  <button
                    key={memberKey}
                    className={`course-filter-option${selectedMemberKey === memberKey ? " is-selected" : ""}`}
                    onClick={() => handleSelect(user)}
                    type="button"
                  >
                    <span className="course-filter-option-title">
                      {user.studentFullName || user.studentEmail || user.userId}
                    </span>
                    <span className="course-filter-option-meta">
                      {[
                        user.source === "Student" ? "Student" : "Klient",
                        user.studentNumber,
                        user.studentEmail || user.userId,
                      ]
                        .filter(Boolean)
                        .join(" | ")}
                      {user.hasEnrollmentForCourse ? " | zapis" : " | brak zapisu"}
                    </span>
                  </button>
                );
              })
            : null}

          {!isLoading && visibleMembers.length === 0 ? (
            <div className="empty-box">Brak osob pasujacych do wyszukiwania.</div>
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
