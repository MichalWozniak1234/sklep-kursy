import {
  STATUS_CANCELLED,
  STATUS_COMPLETED,
  STATUS_RESCHEDULED,
  STATUS_SCHEDULED,
} from "@/features/schedule/utils/scheduleSaveMapper";

export interface ScheduleStatusPresentation {
  className: string;
  label: string;
}

export function getScheduleStatusPresentation(status: number): ScheduleStatusPresentation {
  switch (status) {
    case STATUS_SCHEDULED:
      return { className: "is-scheduled", label: "Zaplanowane" };
    case STATUS_CANCELLED:
      return { className: "is-cancelled", label: "Odwolane" };
    case STATUS_COMPLETED:
      return { className: "is-completed", label: "Zakonczone" };
    case STATUS_RESCHEDULED:
      return { className: "is-rescheduled", label: "Przelozone" };
    default:
      return { className: "is-unknown", label: String(status) };
  }
}

export const scheduleStatusLegendItems = [
  getScheduleStatusPresentation(STATUS_SCHEDULED),
  getScheduleStatusPresentation(STATUS_COMPLETED),
  getScheduleStatusPresentation(STATUS_CANCELLED),
  getScheduleStatusPresentation(STATUS_RESCHEDULED),
];
