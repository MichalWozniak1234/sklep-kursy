import type { LecturerPickerItem } from "@/features/lecturers/types/lecturer";
import type { Room } from "@/features/rooms/types/room";
import { formatScheduleDateLabel } from "@/features/schedule/utils/scheduleDateKey";
import { formatMinutesLabel } from "@/features/schedule/utils/scheduleDaySlots";
import type { TimeGridWizardDayPlan } from "@/features/schedule/utils/scheduleTimeGridWizardPlan";

interface ScheduleWizardBulkMeetingsPreviewProps {
  dayPlans: TimeGridWizardDayPlan[];
  lecturers: LecturerPickerItem[];
  rooms: Room[];
}

export default function ScheduleWizardBulkMeetingsPreview({
  dayPlans,
  lecturers,
  rooms,
}: ScheduleWizardBulkMeetingsPreviewProps) {
  const previewRows = dayPlans
    .flatMap((plan) =>
      plan.entries.map((entry) => ({
        dateKey: plan.dateKey,
        entry,
      }))
    )
    .sort((a, b) => {
      if (a.dateKey !== b.dateKey) {
        return a.dateKey.localeCompare(b.dateKey);
      }
      return a.entry.startMinutes - b.entry.startMinutes;
    });

  if (previewRows.length === 0) {
    return (
      <div className="schedule-wizard__bulk-preview">
        <div className="schedule-wizard__bulk-preview-header">
          <strong>Podglad spotkan</strong>
        </div>
        <div className="empty-box">Wybierz bloki lub dodaj reczne spotkania, aby zobaczyc podglad.</div>
      </div>
    );
  }

  return (
    <div className="schedule-wizard__bulk-preview">
      <div className="schedule-wizard__bulk-preview-header">
        <strong>Podglad spotkan</strong>
        <span className="schedule-wizard__hint-inline">{previewRows.length} terminow</span>
      </div>

      <div className="schedule-wizard__bulk-preview-list">
        {previewRows.map(({ dateKey, entry }) => {
          const room = rooms.find((item) => item.id === entry.roomId);
          const lecturer = lecturers.find((item) => item.id === entry.lecturerId);
          const timeLabel = `${formatMinutesLabel(entry.startMinutes)} - ${formatMinutesLabel(entry.endMinutes)}`;

          return (
            <div className="schedule-wizard__bulk-preview-row" key={`${dateKey}:${entry.id}`}>
              <span className="schedule-wizard__bulk-preview-date">
                {formatScheduleDateLabel(dateKey)}
              </span>
              <span className="schedule-wizard__bulk-preview-time">{timeLabel}</span>
              <span
                className={[
                  "schedule-wizard__bulk-preview-room",
                  !room ? "schedule-wizard__bulk-preview-room--missing" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {room?.name ?? "Brak sali"}
              </span>
              <span className="schedule-wizard__bulk-preview-lecturer">
                {lecturer?.fullName ?? "Brak prowadzacego"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
