import StudentMeetingListItemRow from "@/features/my-courses/components/StudentMeetingListItemRow";
import { useStudentCourseMeetingsPage } from "@/features/my-courses/hooks/useStudentCourseMeetingsPage";

interface StudentCourseMeetingsPageProps {
  courseId: number;
  deliveryId?: number;
  onBackToCourse: () => void;
}

export default function StudentCourseMeetingsPage({
  courseId,
  deliveryId,
  onBackToCourse,
}: StudentCourseMeetingsPageProps) {
  const { meetings, isLoading, error } = useStudentCourseMeetingsPage(courseId, deliveryId);
  const countLabel = meetings.length === 1 ? "1 spotkanie" : `${meetings.length} spotkań`;

  return (
    <div className="page-layout my-courses-page">
      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Spotkania</h1>
          <p className="home-section-subtitle">
            {isLoading ? "Ładowanie spotkań..." : countLabel}
          </p>
        </div>
      </div>

      <div className="page-layout-body">
        <div className="my-course-detail-toolbar">
          <button className="my-course-back-btn" onClick={onBackToCourse} type="button">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Powrót do kursu
          </button>
        </div>

        {error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie spotkań...</p>
          </div>
        ) : meetings.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak spotkań w harmonogramie</p>
            <p className="home-section-subtitle">
              Spotkania pojawią się tutaj po zapisaniu harmonogramu kursu w systemie.
            </p>
          </div>
        ) : (
          <div className="my-course-list">
            {meetings.map((meeting) => (
              <StudentMeetingListItemRow
                courseId={courseId}
                deliveryId={deliveryId}
                key={meeting.id}
                meeting={meeting}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
