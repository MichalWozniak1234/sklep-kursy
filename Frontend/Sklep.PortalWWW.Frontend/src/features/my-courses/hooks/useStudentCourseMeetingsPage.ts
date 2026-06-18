import { useEffect, useState } from "react";
import { studentMeetingsApi } from "../api/studentMeetingsApi";
import type { StudentCourseMeetingListItem } from "../types/studentMeeting";

export interface StudentCourseMeetingsPageState {
  meetings: StudentCourseMeetingListItem[];
  isLoading: boolean;
  error: string | null;
}

export function useStudentCourseMeetingsPage(
  courseId: number,
  deliveryId?: number,
): StudentCourseMeetingsPageState {
  const [meetings, setMeetings] = useState<StudentCourseMeetingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMeetings() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await studentMeetingsApi.getMeetings(courseId, deliveryId);
        if (!cancelled) {
          setMeetings(data);
        }
      } catch {
        if (!cancelled) {
          setMeetings([]);
          setError("Nie udało się pobrać listy spotkań.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadMeetings();

    return () => {
      cancelled = true;
    };
  }, [courseId, deliveryId]);

  return { meetings, isLoading, error };
}
