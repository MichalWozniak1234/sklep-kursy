import { useEffect, useState } from "react";
import { lecturerMeetingsApi } from "../api/lecturerMeetingsApi";
import type { LecturerCourseMeetingListItem } from "../types/lecturerMeeting";

export interface LecturerCourseMeetingsPageState {
  meetings: LecturerCourseMeetingListItem[];
  isLoading: boolean;
  error: string | null;
}

export function useLecturerCourseMeetingsPage(
  courseId: number,
  deliveryId?: number,
): LecturerCourseMeetingsPageState {
  const [meetings, setMeetings] = useState<LecturerCourseMeetingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadMeetings() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await lecturerMeetingsApi.getMeetings(courseId, deliveryId);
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
